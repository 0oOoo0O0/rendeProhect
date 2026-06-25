import './style.css'
//引入threejs库
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {GUI} from'three/examples/jsm/libs/lil-gui.module.min.js'
//引入GLTF加载器
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js' 
//引入刚体碰撞依赖-0
import {Octree} from 'three/examples/jsm/math/Octree.js'
import {Capsule} from 'three/examples/jsm/math/Capsule.js'



//初始三维场景
const scene = new THREE.Scene()
//设置八叉树与加载工厂的碰撞模型 刚体碰撞-1
const worldOctree = new Octree()
const world = await new GLTFLoader().loadAsync("../static/工厂碰撞.glb")
worldOctree.fromGraphNode(world.scene)
console.log("碰撞加载完成")

//创建相机
const camera = new THREE.PerspectiveCamera(75,
     window.innerWidth / window.innerHeight, 0.01, 1000)

//创建渲染器
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    doubleSide: true
})
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
//开启阴影渲染
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;

// //创建轨道控制器，并开启阻尼效果
//const controls = new OrbitControls(camera, renderer.domElement)

//加载模型
const gltfLoader = new GLTFLoader()
gltfLoader.load('../static/工厂.glb', (gltf) => { 

    gltf.scene.traverse(function (object){
        if (object.isMesh) {
            
            object.castShadow = true;
            object.receiveShadow = true;
            //双面可见
            object.material.side = THREE.DoubleSide;
        }
    });
    scene.add(gltf.scene)
}
)

//加载丧钟模型
const gltf = await gltfLoader.loadAsync('../static/丧钟.glb')
const player = gltf.scene
player.scale.set(75,75,75)
scene.add(player)
player.traverse(function (object) {
    if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
    }
});

//刚体碰撞-2 创建胶囊几何体
const R = 0.4;//半径
const H = 1.7;//高度
//底部半球球心坐标
const start = new THREE.Vector3(player.position.x, R, player.position.z);
//顶部半球球心坐标
const end = new THREE.Vector3(player.position.x,H-R, player.position.z);
const capsule = new Capsule(start, end, R);


//动画混合器
const mixer = new THREE.AnimationMixer(player)
const action = mixer.clipAction(gltf.animations[0])
action.play()

const cameraGroup = new THREE.Group()
cameraGroup.add(camera)
player.add(cameraGroup)
camera.position.set(0,0.06,-0.141)
camera.lookAt(player.position.clone().add(new THREE.Vector3(0,0.06,0.141)))

let leftButtonBool = false;
document.addEventListener('mousedown',event=>{
    leftButtonBool = true;
})

document.addEventListener('mouseup',(event)=>{
    leftButtonBool = false;
})
const angleMin = THREE.MathUtils.degToRad(-15);
const angleMax = THREE.MathUtils.degToRad(15);

document.addEventListener('mousemove',(event)=>{ 
    if(leftButtonBool){
        player.rotation.y-=event.movementX * 0.01
        cameraGroup.rotation.x+=event.movementY /500
        if(cameraGroup.rotation.x < angleMin){
            cameraGroup.rotation.x = angleMin
        }else if(cameraGroup.rotation.x > angleMax){
            cameraGroup.rotation.x = angleMax
        }
    }
})
let viewBool = true
document.addEventListener('keydown',(event)=>{
    if(event.code === 'KeyV'){
        viewBool = !viewBool
        if(viewBool){
            camera.position.z = 0.141
        }else{
            camera.position.z = -0.141
        }
    }
})

//创建平行光
const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
//设置平行光位置 100 60 50
directionalLight.position.set(100, 60, 50)
//平行光开始阴影渲染
directionalLight.castShadow = true;
//设置像素
directionalLight.shadow.mapSize.set(1024, 1024);
//模糊边缘
directionalLight.shadow.radius=3;

scene.add(directionalLight)


//设置渲染器的阴影范围
directionalLight.shadow.camera.left = -100 //远裁截面的左
directionalLight.shadow.camera.right = 100 //远裁截面的右
directionalLight.shadow.camera.top = 100 //远裁截面的上    
directionalLight.shadow.camera.bottom = -100 //远裁截面的下
directionalLight.shadow.camera.near = 0.5 //摄像机与近裁截面的距离
directionalLight.shadow.camera.far = 600 //摄像机与远裁截面的距离


//创建环境光
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)


const keyStates = {
    W:false,
    A:false,
    S:false,
    D:false,
}
document.addEventListener('keydown', (event) => {
    if(event.code === 'KeyW') keyStates.W = true
    if(event.code === 'KeyA') keyStates.A = true
    if(event.code === 'KeyS') keyStates.S = true
    if(event.code === 'KeyD') keyStates.D = true
})
document.addEventListener('keyup', (event) => {
    if(event.code === 'KeyW') keyStates.W = false
    if(event.code === 'KeyA') keyStates.A = false
    if(event.code === 'KeyS') keyStates.S = false
    if(event.code === 'KeyD') keyStates.D = false
})
//使用三维向量表达玩家的运动速度
const v= new THREE.Vector3(0,0,0);
const a = 12;
const damping =-0.04;//阻尼
const clock = new THREE.Clock()
const vMax = 10;
let personOnFloor = false;
const g = -9.8

//创建玩家更新动作函数
function updatePlayer(deltaTime){
    if(keyStates.W){
        
    //    if(v.length < vMax){
        const front = new THREE.Vector3()
        player.getWorldDirection(front)
        v.add(front.multiplyScalar(a * deltaTime))
        mixer.update(deltaTime)
    //    }
    }
    if(keyStates.S){
        // if(v.length < vMax){
            const front = new THREE.Vector3()
            player.getWorldDirection(front)
            v.add(front.multiplyScalar(-a * deltaTime))
            mixer.update(deltaTime)
        // w
    }
    if(keyStates.A){
            const front = new THREE.Vector3()
            player.getWorldDirection(front)
            const up  = new THREE.Vector3(0,1,0)
            const left = up.clone().cross(front)
            v.add(left.multiplyScalar(a * deltaTime))
            mixer.update(deltaTime)
    }
    if(keyStates.D){
            const front = new THREE.Vector3()
            player.getWorldDirection(front)
            const up  = new THREE.Vector3(0,1,0)
            const right = front.clone().cross(up)
            v.add(right.multiplyScalar(a * deltaTime))
            mixer.update(deltaTime)
    }
    v.addScaledVector(v, damping)
    const deltaPos = v.clone().multiplyScalar(deltaTime)
  //  player.position.add(deltaPos)

    //刚体碰撞-05
    capsule.translate(deltaPos)
    const result = worldOctree.capsuleIntersect(capsule)
    if (result) {
        capsule.translate(result.normal.multiplyScalar(result.depth)) 
        if(result.normal.y > 0){
            personOnFloor = true
        }
    }else{
        personOnFloor = false
    }

    if(personOnFloor){
        v.y=0
    }else{
        v.y += g * deltaTime
    }
    player.position.copy(capsule.start)
}

//动画循环函数
function animate() {
    const deltaTime = clock.getDelta()
    updatePlayer(deltaTime)
    renderer.render(scene, camera)
    requestAnimationFrame(animate)
}

animate()