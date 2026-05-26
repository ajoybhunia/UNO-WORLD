import type { ClientEvent, ServerEvent } from "../../../shared/types/index.ts";

export class UnoSocket {
  private socket: WebSocket;
  private listeners = new Set<(event: ServerEvent) => void>();
  private pendingEvents: ClientEvent[] = [];
  private isOpen = false;

  constructor(url: string) {
    this.socket = new WebSocket(url);
  }

  onMessage(listener: (event: ServerEvent) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  connect() {
    this.socket.addEventListener("open", () => {
      this.isOpen = true;
      this.pendingEvents.forEach((event) => this.send(event));
      this.pendingEvents = [];
    });

    this.socket.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data) as ServerEvent;
        this.listeners.forEach((listener) => listener(data));
      } catch {
        console.error("Invalid server payload");
      }
    });

    this.socket.addEventListener("error", (event) => {
      console.error("WebSocket error", event);
    });
  }

  send(event: ClientEvent) {
    if (!this.isOpen) {
      this.pendingEvents.push(event);
      return;
    }

    this.socket.send(JSON.stringify(event));
  }
}
