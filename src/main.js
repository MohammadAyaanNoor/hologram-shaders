import GUI from 'lil-gui';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/Addons.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import vertexShader from '../src/shaders/holographic/vertex.vert'
import fragmentShader from '../src/shaders/holographic/fragment.frag'




const canvas = document.querySelector('.webgl');

const scene = new THREE.Scene();

const gltfLoader = new GLTFLoader()
const gui = new GUI()

const colorSelect ={
  color:'#70c1ff'
}
gui.addColor(colorSelect,'color').onChange(()=>{
  material.uniforms.uColor.value.set(colorSelect.color)
})
const material = new THREE.ShaderMaterial({
  vertexShader:vertexShader,
  fragmentShader:fragmentShader,
  uniforms:{
    uTime:new THREE.Uniform(0),
    uColor : new THREE.Uniform(new THREE.Color(colorSelect.color)),
  },
  transparent:true,
  side:THREE.DoubleSide,
  depthWrite:false,
  blending:THREE.AdditiveBlending
  
});

const torusKnot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.6,0.25,128,32),
  material
)
torusKnot.position.x = 3
scene.add(torusKnot)
const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(),
  material
)
sphere.position.x = -3
scene.add(sphere)

let skull = null;
gltfLoader.load('/static/models/skull.glb',(gltf)=>{
  skull = gltf.scene
  skull.traverse((child) =>{
    if(child instanceof THREE.Mesh){
      child.material = material
    }
    scene.add(skull)
  })
  
})


const sizes ={
  width: window.innerWidth,
  height: window.innerHeight
}

window.addEventListener('resize',()=>{
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
})

const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.x = 0;
camera.position.y = 1;
camera.position.z = 5;
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas
})

renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const rendererParameters = {
    clearColor : '#1d1f2a'
  }
  gui.addColor(rendererParameters,'clearColor').onChange(()=>{
    renderer.setClearColor(rendererParameters.clearColor)
  })

const clock = new THREE.Clock();

function tick(){
  const elapsedTime = clock.getElapsedTime()
  material.uniforms.uTime.value = elapsedTime
  sphere.rotation.x = elapsedTime * 0.6
  sphere.rotation.y = elapsedTime * 0.6
  torusKnot.rotation.x = elapsedTime * 0.6
  torusKnot.rotation.y = elapsedTime * 0.6
  if(skull){
    skull.rotation.x = elapsedTime * 0.6
    skull.rotation.y = elapsedTime * 0.6
  }
  controls.update();
  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
}
tick();