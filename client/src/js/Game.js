import { PointerLockControlsCannon } from './PointerLockControlsCannon'
import * as CANNON from 'cannon-es'
import * as THREE from 'three'
import CannonDebugger from 'cannon-es-debugger'

export default class Game {

    constructor() {
        this.initView();
        this.initPhysics();
        this.initPointerLock();

        this.physicalObjects = [];
        this.visualObjects = []; // meshes
        this.otherPlayers = {};
        this.otherPlayersPhysics = {};

        this.timeStep = 1 / 60;
		this.lastCallTime = performance.now();
    }

    initView() {
        this.camera = new THREE.PerspectiveCamera(100, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.scene = new THREE.Scene();
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);
        window.addEventListener('resize', () => { this.onWindowResize(); } );

        // Light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.1)
        this.scene.add(ambientLight)
        const spotlight = new THREE.SpotLight(0xffffff, 0.9, 0, Math.PI / 4, 1)
        spotlight.position.set(10, 30, 20)
        spotlight.target.position.set(0, 0, 0)
        this.scene.add(spotlight)

        const material = new THREE.MeshLambertMaterial({ color: 0xdddddd })
        const floorGeometry = new THREE.PlaneGeometry(300, 300, 100, 100)
        floorGeometry.rotateX(-Math.PI / 2)
        const floor = new THREE.Mesh(floorGeometry, material)
        this.scene.add(floor)

        this.renderer.setClearColor( 0xADD8E6 )
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    initPhysics() {
        this.world = new CANNON.World();
        this.world.defaultContactMaterial.contactEquationStiffness = 1e9;
        this.world.defaultContactMaterial.contactEquationRelaxation = 4;
        this.solver = new CANNON.GSSolver();
        this.solver.iterations = 7;
        this.solver.tolerance = 0.1;
        this.world.solver = new CANNON.SplitSolver(this.solver);
        this.world.gravity.set(0, -20, 0);
        this.physicsMaterial = new CANNON.Material('physics');
        const physics_physics = new CANNON.ContactMaterial(this.physicsMaterial, this.physicsMaterial, {
            friction: 0.0,
            restitution: 0.3,
        });
        this.world.addContactMaterial(physics_physics);
        this.sphereShape = new CANNON.Sphere(0.5);
        this.sphereBody = new CANNON.Body({ mass: 15, material: this.physicsMaterial });
        this.sphereBody.addShape(this.sphereShape);
        this.sphereBody.position.set(0, 5, 0);
        this.sphereBody.linearDamping = 0.9;
        this.world.addBody(this.sphereBody);

        this.groundShape = new CANNON.Plane();
        this.groundBody = new CANNON.Body({ mass: 0, material: this.physicsMaterial });
        this.groundBody.addShape(this.groundShape);
        this.groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        this.world.addBody(this.groundBody);

        this.cannonDebugger = new CannonDebugger(this.scene, this.world, {})
        
    }

    initPointerLock() {
        this.controls = new PointerLockControlsCannon(this.camera, this.sphereBody);
        this.scene.add(this.controls.getObject());

        window.addEventListener('click', this.controls.lock);
        this.controls.addEventListener('lock', () => { this.controls.enabled = true; } );
        this.controls.addEventListener('unlock', () => { this.controls.enabled = false; } );
    }

    update() {
        for (let i = 0; i < this.physicalObjects.length; i++) {
            this.visualObjects[i].position.copy( this.physicalObjects[i].position );
            this.visualObjects[i].quaternion.copy( this.physicalObjects[i].quaternion );
        }

        this.renderer.render(this.scene, this.camera);
        const time = performance.now() / 1000;
        const dt = time - this.lastCallTime;
        this.lastCallTime = time;
        this.world.step(this.timeStep, dt);
        this.controls.update(dt);

        //this.cannonDebugger.update()
    }

    addPlayer(id) {
        const player = new THREE.Mesh(new THREE.BoxGeometry( 1, 1, 1 ), new THREE.MeshNormalMaterial());
        this.scene.add(player);
        this.otherPlayers[id] = player;

        // Applying physics
        const playerShape = new CANNON.Sphere(.5)
        const playerBody = new CANNON.Body({mass: 0, material: this.physicsMaterial});
        playerBody.addShape(playerShape);
        this.world.addBody(playerBody);
        this.otherPlayersPhysics[id] = playerBody;
    }

    removePlayer(id) {
        this.scene.remove(this.otherPlayers[id]);
        delete this.otherPlayers[id];
    }

    updatePlayer(id, data) {
        this.otherPlayers[id].position.copy(JSON.parse(data).data.position);
        this.otherPlayers[id].rotation.copy(JSON.parse(data).data.rotation);
        this.otherPlayersPhysics[id].position.copy(this.otherPlayers[id].position);
    }

    loadMap(mapObject) {
        for (const i in mapObject) {
            const object = mapObject[i];

            const newObject = new THREE.Mesh(new THREE.BoxGeometry(object.visual.size.x, object.visual.size.y, object.visual.size.z), new THREE.MeshBasicMaterial());

            newObject.material.color = new THREE.Color(object.visual.color);
            newObject.position.copy(object.visual.position);

            if (object.visual?.rotation) {
                newObject.rotation.copy(object.visual.rotation);
            }

            this.scene.add(newObject);

            // Applying physics
            console.log(newObject)
            const {depth, height, width} = newObject.geometry.parameters
            const objectShape = new CANNON.Box(new CANNON.Vec3(width/2, height/2, depth/2));
            const objectBody = new CANNON.Body({mass: object.physics.mass, material: this.physicsMaterial});
            objectBody.addShape(objectShape);
            objectBody.position.copy(newObject.position);
            this.world.addBody(objectBody);
        }
    }

    enablePreviewMode(map, cameraBehavior) {

    }

}