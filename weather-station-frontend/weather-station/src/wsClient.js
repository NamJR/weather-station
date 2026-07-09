import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export function createStompClient(onMessage, onConnect) {
  const client = new Client({
    // use SockJS to connect to Spring's /ws endpoint
    webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    debug: function (str) {
      // keep debug light in console
      // console.debug('[STOMP]', str)
    }
  })

  client.onConnect = function (frame) {
    if (onConnect) onConnect(frame)

    // subscribe to topic from backend
    client.subscribe('/topic/sensor', message => {
      try {
        const body = JSON.parse(message.body)
        onMessage && onMessage(body)
      } catch (e) {
        console.error('Failed parse message', e)
      }
    })
  }

  client.onStompError = function (frame) {
    console.error('Broker reported error: ' + frame.headers['message'])
  }

  client.activate()

  return {
    disconnect: () => client.deactivate()
  }
}

export default createStompClient
