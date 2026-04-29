
export default class LocalConnection {

    update(data) {
        this.data = data;
    }

    constructor(peer, socket, gameInstance) {
        this.gameInstance = gameInstance;
        this.data = null;
        this.interval = null;
        this.socket = socket;
        this.localConnection = new RTCPeerConnection()
        this.dataChannel = (this.localConnection).createDataChannel(peer)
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
            console.log(`${peer} has disconnected`)
        }

        this.localConnection.createOffer().then(o => this.localConnection.setLocalDescription(o));

        this.localConnection.onicecandidate = () => { this.socket.emit('offer', {
            from: socket.id,
            to: peer,
            content: JSON.stringify(this.localConnection.localDescription)
        })}
    }

    getAnswer(answer) {
        this.localConnection.setRemoteDescription(answer)
    }
}