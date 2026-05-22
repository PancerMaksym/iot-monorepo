import "@/styles/main.scss";

export default function Home() {
  return (
    <main className="main">
      <div className="inner">
        <h1>
          Smart
          <br />
          Monitoring Platform
        </h1>
        <h2>
          Real-time monitoring, live data streaming,
          <br /> and intelligent anomaly detection for IoT systems.
        </h2>
        <h3>
          Welcome to the Smart Monitoring Platform — a modern solution for
          connecting IoT devices, collecting sensor data, and analyzing it in
          real time. Powered by ESP32 devices, a scalable NestJS backend,
          MediaMTX live streaming, and TensorFlow.js machine learning models,
          the platform can automatically detect unusual events and instantly
          notify users. Monitor your devices, visualize live streams, review
          anomaly reports, and stay informed through a responsive web dashboard
          built for reliability and performance. Fast. Scalable. Intelligent.
        </h3>
      </div>
    </main>
  );
}
