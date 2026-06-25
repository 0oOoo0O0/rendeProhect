import './style.css'
import * as THREE from 'three'
// 引入控制器
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// 引入GUIjs库
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// 场景
const scene = new THREE.Scene();
//创建相机相机位置都设置为500
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
//设置相机位置
camera.position.set(500, 500, 500);
//设置相机朝向
camera.lookAt(0, 0, 0);

// 创建渲染器
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 创建控制器
const controls = new OrbitControls(camera, renderer.domElement);
// 设置控制器阻尼，让控制器更有重量感
controls.enableDamping = true;
controls.dampingFactor = 0.05;

//创建一个坐标系
const axesHelper = new THREE.AxesHelper(500);
scene.add(axesHelper);

//创建天空盒
const cubeTextureLoader = new THREE.CubeTextureLoader();
//设置路径
cubeTextureLoader.setPath('../static/skybox/skyBox3/');
//加载图片路径列表
const skyboxPaths = [
    'posx.jpg',
    'negx.jpg',
    'posy.jpg',
    'negy.jpg',
    'posz.jpg',
    'negz.jpg'
];
const cubeTexture = cubeTextureLoader.load(skyboxPaths);
scene.background = cubeTexture;
scene.environment = cubeTexture;

//创建一个立方体
const cubeGeometry = new THREE.BoxGeometry(400,400,400);
const cubeMaterial = new THREE.MeshStandardMaterial({
    envMap: cubeTexture,
    side: THREE.BackSide
});
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
// scene.add(cube);

//创建GlTF加载器
const gltfLoader = new GLTFLoader();
//加载Gltf模型
gltfLoader.load('../static/model/轿车.glb',(gltf)=>{ 
    scene.add(gltf.scene);

//遍历模型中的子元素
gltf.scene.traverse(function(child) { 
    if (child.isMesh) {
        console.log("Mess元素",child);
        
    }
}); 
//获取模型
const salon = gltf.scene.getObjectByName(" 玻璃01");
//1，设置材质为物理材质2.设置为玻璃3.设置表面光滑4.设置环境贴图5.贴图对Mesh表面的影响6.折射率
salon.material = new THREE.MeshPhysicalMaterial({
    transmission: 1,
    metalness: 0,
    roughness: 0.0,
    envMap: cubeTexture,
    reflectivity: 1,
    ior: 1.5,
});
const shell = gltf.scene.getObjectByName(" 外壳01");
shell.material = new THREE.MeshPhysicalMaterial({
    coloe:0xffffff,
    transmission: 1,
    metalness: 0.9 ,
    roughness: 0.0,
    envMap: cubeTexture,
    reflectivity: 1,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.01,
});
});
//动画循环函数
function animate() {
    // 更新控制器
    controls.update();
    
    // 渲染场景
    renderer.render(scene, camera);
    // 渲染下一帧，就会调用animate函数
    requestAnimationFrame(animate);
}
animate();