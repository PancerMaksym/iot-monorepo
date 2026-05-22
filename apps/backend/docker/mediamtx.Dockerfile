FROM bluenviron/mediamtx:1.7.0 AS base

FROM alpine:3.18

RUN apk add --no-cache curl

COPY --from=base /mediamtx /mediamtx

ENTRYPOINT ["/mediamtx"]