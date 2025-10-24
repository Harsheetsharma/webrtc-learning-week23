import { useEffect } from "react";
export function Receiver() {
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "receiver" }));
    };

    let pc: RTCPeerConnection | null = null;

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "createOffer") {
        pc = new RTCPeerConnection();
        await pc.setRemoteDescription(message.sdp);

        pc.onicecandidate = (event) => {
          console.log(event);
          if (event.candidate) {
            socket?.send(
              JSON.stringify({
                type: "iceCandidate",
                candidate: event.candidate,
              })
            );
          }
        };

        pc.ontrack = (event) => {
          console.log("track received", event);
          const video = document.createElement("video");
          video.controls = true;
          document.body.appendChild(video);
          video.srcObject = event.streams[0];
          setTimeout(() => {
            video.play();
          }, 1000);
        };

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.send(
          JSON.stringify({ type: "createAnswer", sdp: pc.localDescription })
        );
        console.log("Answer sent by receiver:", pc.localDescription);
      } else if (message.type === "createAnswer") {
      } else if (message.type === "iceCandidate") {
        if (pc) {
          await pc?.addIceCandidate(message.candidate);
        }
      }
    };
  }, []);

  return <div></div>;
}
