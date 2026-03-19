import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

class ProductConfigurator {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf5f5f5);
        
        this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.camera.position.set(4, 3, 6);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 12;

        this.parts = {};
        this.materials = {
            seat: new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.7, metalness: 0.1 }),
            legs: new THREE.MeshStandardMaterial({ color: 0xbdc3c7, roughness: 0.1, metalness: 0.8 }),
            wood: new THREE.MeshStandardMaterial({ color: 0x8e44ad, roughness: 0.6, metalness: 0.1 }) // Placeholder for wood
        };

        this.initLights();
        this.createChair();
        this.initUI();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
        directionalLight.position.set(5, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        this.scene.add(directionalLight);

        const pointLight = new THREE.PointLight(0xffffff, 0.5);
        pointLight.position.set(-5, 2, -5);
        this.scene.add(pointLight);
    }

    createChair() {
        const chairGroup = new THREE.Group();
        this.scene.add(chairGroup);

        // Seat
        const seatGeometry = new THREE.BoxGeometry(2, 0.3, 2);
        const seat = new THREE.Mesh(seatGeometry, this.materials.seat);
        seat.position.y = 1;
        seat.castShadow = true;
        seat.receiveShadow = true;
        chairGroup.add(seat);
        this.parts.seat = seat;

        // Backrest
        const backrestGeometry = new THREE.BoxGeometry(2, 1.5, 0.2);
        const backrest = new THREE.Mesh(backrestGeometry, this.materials.seat);
        backrest.position.set(0, 1.9, -0.9);
        backrest.castShadow = true;
        backrest.receiveShadow = true;
        chairGroup.add(backrest);
        this.parts.backrest = backrest;

        // Legs
        const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1);
        const legPositions = [
            [-0.8, 0.5, -0.8], [0.8, 0.5, -0.8],
            [-0.8, 0.5, 0.8], [0.8, 0.5, 0.8]
        ];

        this.parts.legs = [];
        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, this.materials.legs);
            leg.position.set(...pos);
            leg.castShadow = true;
            leg.receiveShadow = true;
            chairGroup.add(leg);
            this.parts.legs.push(leg);
        });

        // Floor shadow plane
        const shadowPlaneGeometry = new THREE.PlaneGeometry(10, 10);
        const shadowPlaneMaterial = new THREE.ShadowMaterial({ opacity: 0.1 });
        const shadowPlane = new THREE.Mesh(shadowPlaneGeometry, shadowPlaneMaterial);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = 0;
        shadowPlane.receiveShadow = true;
        this.scene.add(shadowPlane);
    }

    initUI() {
        const colorBtns = document.querySelectorAll('.color-btn');
        colorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const color = e.target.dataset.color;
                this.updatePartColor('seat', color);
                
                // Update UI active state
                colorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        const materialBtns = document.querySelectorAll('.material-btn');
        materialBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const materialType = e.target.dataset.material;
                this.updateLegMaterial(materialType);
                
                // Update UI active state
                materialBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    updatePartColor(partKey, color) {
        if (this.parts[partKey]) {
            this.parts[partKey].material.color.set(color);
            if (partKey === 'seat' && this.parts.backrest) {
                this.parts.backrest.material.color.set(color);
            }
        }
    }

    updateLegMaterial(type) {
        let color = 0xbdc3c7;
        let roughness = 0.1;
        let metalness = 0.8;
        let priceAdd = 0;

        switch (type) {
            case 'metal':
                color = 0xbdc3c7;
                roughness = 0.1;
                metalness = 0.8;
                priceAdd = 0;
                break;
            case 'wood':
                color = 0x8b4513; // Brown
                roughness = 0.8;
                metalness = 0.0;
                priceAdd = 150;
                break;
            case 'black':
                color = 0x111111;
                roughness = 0.4;
                metalness = 0.5;
                priceAdd = 50;
                break;
        }

        this.parts.legs.forEach(leg => {
            leg.material.color.set(color);
            leg.material.roughness = roughness;
            leg.material.metalness = metalness;
        });

        const priceEl = document.getElementById('price');
        priceEl.textContent = 499 + priceAdd;
    }

    onWindowResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the application
window.addEventListener('DOMContentLoaded', () => {
    new ProductConfigurator();
});
