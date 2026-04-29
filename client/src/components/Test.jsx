import React, { useEffect } from 'react'
import Game from '../js/Game'
import { io } from 'socket.io-client'
import RTC from '../js/RTC'

export default function Test() {

  	useEffect(() => {

		const _game = new Game();
		const _socket = io("http://localhost:8080");
		const client = new RTC(_socket, _game);

		document.addEventListener('mousedown', e => {
			e.preventDefault();

		})

		setTimeout(() => {
			for(let i in Object.keys(client.localConnections)) {
				client.acceptAnswer(Object.keys(client.localConnections)[i], JSON.parse(client.answers[Object.keys(client.localConnections)[i]]))
			}
		}, 2000);

		_game.loadMap([
			{
				visual: {
					size: {x: .25, y: 2, z: 7},
					position: {x: 1, y: 0.5, z: 1},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},
			{
				visual: {
					size: {x: .25, y: 2, z: 3},
					position: {x: 7, y: 0.5, z: -1},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},
			{
				visual: {
					size: {x: .25, y: 2, z: 3},
					position: {x: 7, y: 0.5, z: 3},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 14, y: 0.25, z: 7.5},
					position: {x: 7.625, y: 1.625, z: 1},
					color: "#323232"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 5.75, y: 2, z: .25},
					position: {x: 4, y: 0.5, z: -2.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 13, y: 0.25, z: 6.5},
					position: {x: 7.625, y: 0, z: 1},
					color: "#63462D"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 3, y: 2, z: .25},
					position: {x: 8.625, y: 0.5, z: -2.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 3, y: 2, z: .25},
					position: {x: 12.625, y: 0.5, z: -2.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},
			{
				visual: {
					size: {x: .25, y: 2, z: 7},
					position: {x: (14.25), y: 0.5, z: 1},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 2, z: .25},
					position: {x: 9.625, y: 0.5, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 2, z: .25},
					position: {x: 11.625, y: 0.5, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 2, z: .25},
					position: {x: 7.625, y: 0.5, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 2, z: .25},
					position: {x: 13.625, y: 0.5, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 1, z: .25},
					position: {x: 8.625, y: 0.25, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			},{
				visual: {
					size: {x: 1, y: 1, z: .25},
					position: {x: 12.625, y: 0.25, z: 4.375},
					color: "#003f88"
				},
				physics: {
					mass: 0
				}
			}
		])

		animate();
		function animate() {
			requestAnimationFrame(animate);

			client.update({position: _game.sphereBody.position, rotation: _game.controls.getObject().rotation});
			//console.log(_game.otherPlayersPhysics)

			_game.update();
		}

  	}, []);

  return (
    <>
		
	</>
  )
}
