import { Injectable, OnModuleInit } from '@nestjs/common';
import * as tf from '@tensorflow/tfjs-node';
import fs from 'fs';
import path from 'path';

@Injectable()
export class YamnetService implements OnModuleInit {
  private model!: tf.GraphModel;
  private classMap: string[] = [];

  private TARGET_KEYWORDS = ['siren', 'alarm', 'emergency', 'buzzer'];

  private scoreHistory: number[] = [];

  async onModuleInit() {
    await this.loadModel();
    await this.loadClassMap();
  }

  private async loadModel() {
    console.log('Loading YAMNet...');
    this.model = await tf.loadGraphModel(
      'file://apps/ml-service/yamnet/model/model.json',
    );
    console.log('YAMNet loaded');
  }

  private async loadClassMap() {
    console.log('Loading class map...');

    const csvPath = path.join(
      process.cwd(),
      'apps',
      'ml-service',
      'yamnet',
      'yamnet_class_map.csv',
    );

    const csvData = fs.readFileSync(csvPath, 'utf-8');

    this.classMap = csvData
      .split('\n')
      .slice(1)
      .map((line) => line.split(',')[2]?.trim());

    console.log('Class map loaded:', this.classMap.length);
  }

  private bufferToTensor(buffer: Buffer): tf.Tensor1D {
    if (buffer.length < 2) {
      return tf.tensor1d(new Float32Array(16000));
    }

    const floatArray = new Float32Array(buffer.length / 2);

    for (let i = 0; i < floatArray.length; i++) {
      const int16 = buffer.readInt16LE(i * 2);
      floatArray[i] = int16 / 32768;
    }

    let max = 0;
    for (let i = 0; i < floatArray.length; i++) {
      const v = Math.abs(floatArray[i]);
      if (v > max) max = v;
    }

    if (max > 0) {
      for (let i = 0; i < floatArray.length; i++) {
        floatArray[i] /= max;
      }
    }

    if (floatArray.length < 16000) {
      const padded = new Float32Array(16000);
      padded.set(floatArray);
      return tf.tensor1d(padded);
    }

    return tf.tensor1d(floatArray.slice(0, 16000));
  }

  async classify(buffer: Buffer) {
    const waveform = this.bufferToTensor(buffer);

    const result = this.model.execute(waveform) as tf.Tensor[];

    const scoresTensor = result[0];
    const data = scoresTensor.dataSync();

    const scores: number[][] = [Array.from(data)];

    const bestMatch = this.detectTargetSound(scores);

    this.scoreHistory.push(bestMatch.score);

    if (this.scoreHistory.length > 5) {
      this.scoreHistory.shift();
    }

    const avg =
      this.scoreHistory.reduce((a, b) => a + b, 0) /
      this.scoreHistory.length;

    return {
      detected: bestMatch.detected || avg > 0.25,
      className: bestMatch.className,
      score: avg,
    };
  }

  private detectTargetSound(scores: number[][]) {
    const threshold = 0.25;

    let bestMatch = {
      detected: false,
      className: null as string | null,
      score: 0,
    };

    for (const frame of scores) {
      for (let i = 0; i < frame.length; i++) {
        const rawName = this.classMap[i];

        if (!rawName) continue;

        const className = rawName
          .replace(/"/g, '')
          .replace(/\r/g, '')
          .trim()
          .toLowerCase();

        const score = frame[i];

        if (
          this.TARGET_KEYWORDS.some((k) => className.includes(k)) &&
          score > threshold &&
          score > bestMatch.score
        ) {
          bestMatch = {
            detected: true,
            className,
            score,
          };
        }
      }
    }

    return bestMatch;
  }
}