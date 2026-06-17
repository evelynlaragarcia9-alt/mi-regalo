// --- CONFIGURACIÓN ESTRUCTURAL ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 4;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const composer = new THREE.EffectComposer(renderer);
composer.addPass(new THREE.RenderPass(scene, camera));
const bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
composer.addPass(bloomPass);

// --- PARTÍCULAS PRINCIPALES ---
const count = 50000;
const geometry = new THREE.BufferGeometry();
const pos = new Float32Array(count * 3);
const colorArr = new Float32Array(count * 3);

for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    colorArr[i * 3] = 0.6; colorArr[i * 3 + 1] = 0.1; colorArr[i * 3 + 2] = 0.9;
}
geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));
const particles = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.02, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true }));
scene.add(particles);

// --- MARIPOSA DE LUZ ---
const butterflyGeo = new THREE.BufferGeometry();
const bCount = 500;
const bPos = new Float32Array(bCount * 3);
butterflyGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
const butterflyMat = new THREE.PointsMaterial({ size: 0.04, color: 0xffffff, transparent: true, opacity: 0 });
const butterfly = new THREE.Points(butterflyGeo, butterflyMat);
scene.add(butterfly);

// --- ELEMENTOS DE TEXTO ---
const createTextElement = (content, size) => {
    const el = document.createElement('div');
    el.style.position = 'absolute'; el.style.top = '50%'; el.style.left = '50%';
    el.style.transform = 'translate(-50%, -50%)'; el.style.color = '#ffffff';
    el.style.fontFamily = 'Georgia, serif'; el.style.fontSize = size;
    el.style.textAlign = 'center'; el.style.opacity = '0';
    el.style.transition = 'opacity 3s ease-in-out';
    el.style.textShadow = '0 0 10px #8a2be2, 0 0 20px #8a2be2';
    el.innerHTML = content;
    document.body.appendChild(el);
    return el;
};

const introMsg = createTextElement("Para mi Truskis", "4rem");
const poemMsg = createTextElement("Dicen que el amor es una construcción, pero lo nuestro es un incendio. Es la complicidad de dos naufragios que encontraron tierra firme en el caos del otro. No busco la perfección de los poetas, busco la verdad de tus manos sosteniendo las mías mientras el mundo arde. Gracias por ser el dueño de mi alma, por hacerme sentir que, incluso en la farsa de este universo, nuestra entrega es lo único real que nos queda. Por incendiar el mundo conmigo, hoy y siempre.Feliz 4to aniversario♥Te amo", "1.4rem");

let time = 0;
function animate() {
    requestAnimationFrame(animate);
    const p = particles.geometry.attributes.position.array;
    
    if (time > 1 && time < 5) introMsg.style.opacity = '1';
    else introMsg.style.opacity = '0';
    
    if (time > 18) {
        poemMsg.style.opacity = '1';
        butterflyMat.opacity = 1; // Aparece la mariposa
        // Lógica de vuelo: trayectoria en infinito (lemniscata)
        const bP = butterfly.geometry.attributes.position.array;
        for(let i=0; i<bCount; i++) {
            const t = time * 0.5;
            const wing = Math.sin(time * 10) * 0.2; // Efecto de aleteo
            bP[i*3] = Math.sin(t) * 2;
            bP[i*3+1] = Math.cos(t) * Math.sin(t) * 2 + wing * (i%2 ? 1 : -1);
            bP[i*3+2] = Math.cos(t);
        }
        butterfly.geometry.attributes.position.needsUpdate = true;
    }

    for (let i = 0; i < count; i++) {
        let tx = 0, ty = 0;
        if (time < 8) { tx = Math.sin(time + i) * 2; ty = Math.cos(time + i) * 2; }
        else if (time < 16) {
            const t = (i / count) * Math.PI * 8;
            tx = Math.sin(t) * (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t)) / 3;
            ty = Math.cos(t) * (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t)) / 3;
        } else {
            const t = (i / count) * Math.PI * 2;
            const pulse = 1 + Math.sin(time * 3) * 0.05;
            tx = (16 * Math.sin(t) ** 3 / 15) * pulse;
            ty = ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15) * pulse;
        }
        p[i*3] += (tx - p[i*3]) * 0.02;
        p[i*3+1] += (ty - p[i*3+1]) * 0.02;
        p[i*3+2] += (Math.sin(time * 0.5) * 0.5 - p[i*3+2]) * 0.02;
    }
    
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y = Math.sin(time * 0.1) * 0.5;
    time += 0.015;
    composer.render();
}
animate();