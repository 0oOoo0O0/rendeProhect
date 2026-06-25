import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// 引入GUIjs库
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js'
//引入GLTF加载器
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
// 场景
const scene = new THREE.Scene();
//创建相机相机位置都设置为500
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
//设置相机位置
camera.position.set(18, 21, 40);
//设置相机朝向
camera.lookAt(0, 0, 0);

// 创建渲染器
const renderer = new THREE.WebGLRenderer({antialias:true,
  doubleSide:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
//开启阴影
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
const controls = new OrbitControls(camera, renderer.domElement);
//线性雾
//参数 颜色 开始位置 结束位置
// scene.fog=new THREE.Fog(0xffffff, 0, 100)
//指数雾
scene.fog=new THREE.FogExp2(0xffffff, 0.05)
// //创建一个坐标系
// const axesHelper = new THREE.AxesHelper(500);
// scene.add(axesHelper);

// //创建一个球体5,20,20
// const sphere =new THREE.Mesh( new THREE.SphereGeometry(5, 20, 20),
// new THREE.MeshStandardMaterial({
//     color:0xffffff,
//     doubleSide:true
// })
// )
// //球体产生阴影
// sphere.castShadow = true;
// //设置球体位置 y轴上5
// sphere.position.set(0, 5, 0);
// scene.add(sphere) 
// //创建一个平面 10，10
// const plane=new THREE.Mesh( new THREE.PlaneGeometry(100, 100),
// new THREE.MeshStandardMaterial({
//     color:0xffffff,
//     doubleSide:true
// })
// )
//plane.rotateX(-Math.PI/2)
// plane.receiveShadow = true;
// scene.add(plane)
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
//加载模型
const gltfLoader = new GLTFLoader();
gltfLoader.load('../static/工厂.glb',(gltf)=>{ 
    
    gltf.scene.traverse(function(object) { 
        if (object.isMesh) {
            object.mater
            object.castShadow=true;
            object.receiveShadow=true;
            
        }
    });
    scene.add(gltf.scene);
});



//创建点光源
const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.intensity = 1000;
pointLight.position.set(20, 20, 20);
pointLight.castShadow = true;

//创建点光源辅助器
const pointLightHelper = new THREE.PointLightHelper(pointLight, 5);
// scene.add(pointLightHelper);
// scene.add(pointLight)

//创建平行光
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
//设置平行光位置 100，690，50
directionalLight.position.set(100, 60, 50);
directionalLight.castShadow = true;
const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight, 5);
//设置像素
directionalLight.shadow.mapSize.set(1024, 1024);
scene.add(directionalLightHelper);
scene.add(directionalLight)
//设置渲染器的阴影范围
directionalLight.shadow.camera.top = 100
directionalLight.shadow.camera.bottom = -100
directionalLight.shadow.camera.left = -100
directionalLight.shadow.camera.right = 100
directionalLight.shadow.camera.near = 0.5
directionalLight.shadow.camera.far = 600

//创建平行光阴影辅助器
const directionalLightShadowHelper =new THREE.CameraHelper(directionalLight.shadow.camera)
scene.add(directionalLightShadowHelper)

//创建Gui调试平行光
const gui = new GUI();
gui.add(directionalLight.shadow.camera, 'top', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})
gui.add(directionalLight.shadow.camera, 'bottom', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})
gui.add(directionalLight.shadow.camera, 'left', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})
gui.add(directionalLight.shadow.camera, 'right', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})
gui.add(directionalLight.shadow.camera, 'near', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})
gui.add(directionalLight.shadow.camera, 'far', -100, 100).onChange(() =>{
    directionalLightShadowHelper.update()
})

// 动画循环函数
function animate() {
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();