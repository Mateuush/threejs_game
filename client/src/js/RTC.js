import RemoteConnection from './RemoteConnection'
import LocalConnection from './LocalConnection'

export default class RTC {
    constructor(socket, gameInstance){
        this.localConnections = {};
        this.remoteConnections = {};
        this.offers = {};
        this.answers = {};
        this.socket = socket;
        this.gameInstance = gameInstance;

        this.socket.on("list_of_players", data => {
			for(const i in data){
				this.setNewLocalConnection(data[i]);
			}
		});

		this.socket.on('offer', offer => {
            this.setNewRemoteConnection(offer.from, JSON.parse(offer.content));
        });

        this.socket.on('answer', answer => {
            this.answers[answer.from] = answer.content;
        });

        window.onbeforeunload = () => {

			for (const i in this.localConnections) {
                this.localConnections[i].dataChannel.close();
			}
            
			for (const i in this.remoteConnections) {
				this.remoteConnections[i].dataChannel.close();
			}

		}
    }

    update(data) {
        for(const i in this.localConnections) {
            this.localConnections[i].update(data);
        }

        for(const i in this.remoteConnections) {
            this.remoteConnections[i].update(data);
        }
    }

    setNewLocalConnection(peer) {
        this.localConnections[peer] = new LocalConnection(peer, this.socket, this.gameInstance);
    }

    acceptAnswer(peer, answer) {
        this.localConnections[peer].getAnswer(answer);
    }

    setNewRemoteConnection(peer, offer) {
        this.remoteConnections[peer] = new RemoteConnection(peer, offer, this.socket, this.gameInstance);
    }
    
}