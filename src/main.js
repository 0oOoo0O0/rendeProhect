import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// 引入GUIjs库
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js'

// 场景
const scene = new THREE.Scene();
//创建相机相机位置都设置为500
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
//设置相机位置
camera.position.set(500, 500, 500);
//设置相机朝向
camera.lookAt(0, 0, 0);

// 创建渲染器
const renderer = new THREE.WebGLRenderer({antialias:true,
  doubleSide:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);


//创建一个坐标系
const axesHelper = new THREE.AxesHelper(500);
scene.add(axesHelper);
//创建一个立方体
const cubeGeometry = new THREE.BoxGeometry(100,100,100);
//创建一个材质
const cubeMaterial = new THREE.MeshBasicMaterial({color:0x00ff00});
const cube = new THREE.Mesh(cubeGeometry,cubeMaterial);
scene.add(cube);
//添加点光源
const PointLight = new THREE.PointLight(0xffffff,50000);
PointLight.position.set(0,0,60);
const PointLightHelper = new THREE.PointLightHelper(PointLight);
scene.add(PointLightHelper);
scene.add(PointLight);

//添加GUI
const gui = new GUI();
gui.add(PointLight.position,'x',-500,500,1).name('点光源X轴位置');
gui.add(PointLight.position,'y',-500,500,1).name('点光源Y轴位置');
gui.add(PointLight.position,'z',-500,500,1).name('点光源Z轴位置');

//设置物体颜色，金属度粗糙度
cube.material.color.set(0xff0000);
cube.material.metalness = 1;
cube.material.roughness = 0;
//gui添加金属度调试
gui.add(cube.material,'metalness',0,1).name('金属度');
gui.add(cube.material,'roughness',0,1).name('粗糙度');
gui.add(cube.material,'clearcoat',0,1).name('清漆度');
gui.add(cube.material,'clearcoatRoughness',0,1).name('清漆粗糙度')

//动画循环函数
function animate() {
    // 渲染场景
    renderer.render(scene, camera);
    // 渲染下一帧，就会调用animate函数
    requestAnimationFrame(animate);
}
animation();


