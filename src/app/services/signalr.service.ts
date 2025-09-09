import { Injectable, NgZone } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Observable, Subject } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({ providedIn: 'root' })
export class SignalRService {
  private connection?: signalR.HubConnection;
  private readonly newData$ = new Subject<any>();

  constructor(private zone: NgZone) {}

  async start(): Promise<void> {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.apiBase}/hubs/notifications`, {
        // If using cookie auth: withCredentials: true
        // If using JWT: provide accessTokenFactory 
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // server -> client event name must match SendAsync("newData", ...) on my api
    this.connection.on('newData', (payload: any) => {
      // jump back into Angular zone so change detection runs
      this.zone.run(() => this.newData$.next(payload));
    });

    await this.connection.start();
  }

  onNewData(): Observable<any> {
    return this.newData$.asObservable();
  }
}
