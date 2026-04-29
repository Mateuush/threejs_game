
export default class RemoteConnection {

    update(data) {
        this.data = data;
    }

    constructor(peer, offer, socket, gameInstance) {
        this.gameInstance = gameInstance;
        this.data = null;
        this.interval = null;
        this.socket = socket;
        this.remoteConnection = new RTCPeerConnection()
        this.remoteConnection.ondatachannel = e => {
            this.dataChannel = e.channel;
            this.dataChannel.onmessage = e => {
                const {data} = e;
                gameInstance.updatePlayer(peer, data);
            }

            this.dataChannel.onopen = () => {
                gameInstance.addPlayer(peer);

                this.interval = setInterval(() => {
                    this.dataChannel.send(JSON.stringify({from: socket.id, data: this.data}))
                }, 1000/200);
            }

            this.dataChannel.onclose = () => {
                clearInterval(this.interval);
                gameInstance.removePlayer(peer);
                console.log('zamykamy')
            }
        }

        this.remoteConnection.setRemoteDescription(offer).then(a => console.log('offer set!'))
        this.remoteConnection.createAnswer().then(a => this.remoteConnection.setLocalDescription(a)).then(a => console.log('answer created'))
        this.remoteConnection.onicecandidate = () => this.socket.emit('answer', {
            from: socket.id,
            to: peer,
            content: JSON.stringify(this.remoteConnection.localDescription)
        })
    }
}