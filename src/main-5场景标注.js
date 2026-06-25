import './style.css'
//引入threejs库
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
// 引入GUIjs库
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js'
//引入GLTF加载器
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
//引入刚体碰撞依赖-0
import { Octree } from 'three/examples/jsm/math/Octree.js'
import { Capsule } from 'three/examples/jsm/math/Capsule.js'
//引入射线拾取-0 引入对应库
//引入后处理加载器
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
//引入渲染器通道
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
//引入OutLinePass通道 引入高亮描边
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js'
//伽马校正处理Shader
import { GammaCorrectionShader } 
from 'three/addons/shaders/GammaCorrectionShader.js'
import { ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
//场景标注-1 引入依赖
import{
  CSS2DRenderer
} from 'three/addons/renderers/CSS2DRenderer.js'
import tag from "./tag.js"
import { mod } from 'three/tsl'

// 初始化三维场景
const scene = new THREE.Scene();
//设置八叉树与加载工厂的碰撞模型 刚体碰撞-1
const worldOctree = new Octree()
const world = await new GLTFLoader().loadAsync("../static/工厂碰撞.glb")
worldOctree.fromGraphNode(world.scene)
console.log("工厂碰撞加载完成")

// 创建相机
const camera = new THREE.PerspectiveCamera(75, 
    window.innerWidth / window.innerHeight, 0.01, 1000);

//创建渲染器
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    doubleSide: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
//开启阴影渲染
renderer.shadowMap.enabled = true;
//设置阴影渲染类型
renderer.shadowMap.type = THREE.VSMShadowMap;
// 创建控制器
// const controls = new OrbitControls(camera, renderer.domElement);

//加载模型 射线拾取-02
const gltfLoader = new GLTFLoader()
const modelScene = await gltfLoader.loadAsync("../static/工厂.glb")
const model = modelScene.scene
model.traverse(function (object) {
  if (object.isMesh) {
    object.castShadow = true;
    object.receiveShadow = true;
  }
});
scene.add(model)


//加载丧钟模型
const gltf = await gltfLoader.loadAsync("../static/丧钟.glb")
const player = gltf.scene
player.scale.set(75, 75, 75)
scene.add(player)
player.traverse(function(object) {
  if (object.isMesh) {
    object.castShadow = true;
    object.receiveShadow = true;
  }
});

//刚体碰撞-2 创建胶囊几何体
const R= 0.4;//角色半径
const H = 1.7//角色高度
//底部半球球心坐标
const start = new THREE.Vector3(player.position.x, R, player.position.z)
//顶部半球球心坐标
const end = new THREE.Vector3(player.position.x, H-R, player.position.z)
const capsule = new Capsule(start, end, R)


//创建动画混合器
const mixer = new THREE.AnimationMixer(player)
const action = mixer.clipAction(gltf.animations[0])
action.play()
// 1. 相机组设置（实现跟随）
const cameraGroup = new THREE.Group()
cameraGroup.add(camera)// 相机加入组
player.add(cameraGroup)// 组作为角色子对象，随角色移动
camera.position.set(0,0.06,-0.141)// 初始位置（第一人称）
camera.lookAt(player.position.clone().add(new THREE.Vector3(0,0.06,0.141)))
// 2. 鼠标控制视角旋转
let leftButonBool = false
document.addEventListener('mousedown', (event) => {
  leftButonBool = true;
})
document.addEventListener('mouseup', (event) => {
  leftButonBool = false;
})

const angleMin = THREE.MathUtils.degToRad(-15)// 最小俯仰角
const angleMax = THREE.MathUtils.degToRad(15)// 最大俯仰角


document.addEventListener('mousemove', (event) => {
  if (leftButonBool) {
    player.rotation.y -= event.movementX * 0.01
    cameraGroup.rotation.x += event.movementY /500
    // if(cameraGroup.rotation.x < angleMin){
    //   cameraGroup.rotation.x = angleMin
    // }else if(cameraGroup.rotation.x > angleMax){
    //   cameraGroup.rotation.x = angleMax
    // }
  }
})

let viewBool = true
document.addEventListener('keydown', (event) => {
  if (event.code === 'KeyV') {
    viewBool = !viewBool
    if (viewBool) {
      camera.position.z= 0.141
    } else {
      camera.position.z = -0.141
    }
  }
})

//创建平行光
const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
//设置平行光位置 100,60,50
directionalLight.position.set(100, 60, 50)
//平行光开始阴影渲染
directionalLight.castShadow = true;
//设置像素
directionalLight.shadow.mapSize.set(1024, 1024)
//模糊边缘
directionalLight.shadow.radius = 3

scene.add(directionalLight)


//设置渲染器的阴影范围
directionalLight.shadow.camera.left = -100//远裁截面的左
directionalLight.shadow.camera.right = 100//远裁截面的右
directionalLight.shadow.camera.top = 100//远裁截面的上
directionalLight.shadow.camera.bottom = -100//远裁截面的下
directionalLight.shadow.camera.near = 0.5//摄像机与近裁截面的距离
directionalLight.shadow.camera.far = 600//摄像机与远裁截面的距离


// 创建环境光
const ambientLight = new THREE.AmbientLight (0xffffff, 0.5)
scene.add (ambientLight)


//1.记录按键状态
const keyStates = {
  W: false,
  A: false,
  S: false,
  D: false,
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
//2.使用三维向量表达玩家的运动速度
const v = new THREE.Vector3(0,0,0);
const a = 12;//加速度
const damping = -0.04//阻尼
const clock = new THREE.Clock()
const vMax = 10;
let personOnFloor = false;
const g = -9.8

//3.创建玩家更新动作函数
function updatePlayer(deltaTime) {
  if(keyStates.W){
    if(v.length() < vMax){
      const front = new THREE.Vector3()
      player.getWorldDirection(front)
      v.add(front.multiplyScalar(a*deltaTime))
      mixer.update(deltaTime)
    }
  }
  if(keyStates.S){
    if(v.length() < vMax){
      const front = new THREE.Vector3()
      player.getWorldDirection(front)
      v.add(front.multiplyScalar(-a*deltaTime))
      mixer.update(deltaTime)
    }
  }
  if(keyStates.A){
    const front = new THREE.Vector3()
    player.getWorldDirection(front)
    const up = new THREE.Vector3(0,1,0)
    const left = up.clone().cross(front)
    v.add(left.multiplyScalar(a*deltaTime))
    mixer.update(deltaTime)
  }
  if(keyStates.D){
  const front = new THREE.Vector3()
  player.getWorldDirection(front)
  const up = new THREE.Vector3(0,1,0)
  const right = front.clone().cross(up) 
  v.add(right.multiplyScalar(a*deltaTime))
  mixer.update(deltaTime)
  }
  v.addScaledVector(v, damping)
  const deltaPos = v.clone().multiplyScalar(deltaTime)
  // player.position.add(deltaPos)

  //刚体碰撞-05
  capsule.translate(deltaPos)
  const result = worldOctree.capsuleIntersect(capsule)
  if(result){
    capsule.translate(result.normal.multiplyScalar(result.depth))
    if(result.normal.y > 0){
      personOnFloor = true
    }
  }else{
    personOnFloor = false
  }

  if(personOnFloor){
    v.y = 0
  }else{
    v.y += g * deltaTime
  }

  player.position.copy(capsule.start)
}

//场景标注-02
let chooseObj = null;
const span = document.getElementById('name');

//射线拾取-03 鼠标点击射线拾取交互
addEventListener('click', (event) => {
  const px = event.offsetX
  const py = event.offsetY
  //01 屏幕坐标转设备坐标
  const x = (px/window.innerWidth)*2-1;
  const y = -(py/window.innerHeight)*2+1;
  //02 新建射线
  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(new THREE.Vector2(x,y), camera);
  const cunchu = model.getObjectByName("存储罐");
  console.log("cunchu",cunchu);
  //03 祖先属性设置
  for(let i = 0;i<cunchu.children.length;i++){
    const group = cunchu.children[i]
    group.traverse(function (child) {
      if(child.isMesh){
        child.ancestors = group;
      }
    });
  }
  //04 射线交叉计算拾取模型
  const intersects = raycaster.intersectObjects(cunchu.children)
  if(intersects.length>0){
    console.log("intersects",intersects)
    outlinePass.setSelectedObjects = [intersects[0].object.ancestors]
    //场景标注-03
    //这里需要拿到祖先属性
    const obj=model.getObjectByName(
      intersects[0].object.ancestors.name+'标注');
      //这里需要拿到标注对象
    console.log("obj",obj);
    obj.add(tag);
    chooseObj = obj;
    span.innerHTML = intersects[0].object.ancestors.name;//修改标签数据
    console.log("chooseObj",chooseObj);
  }
})

//场景标注-04 关闭按钮
document.getElementById('close').addEventListener('click',()=>{
  if(chooseObj){
    chooseObj.remove(tag);//移除标签
    outlinePass.selectedObjects = [] //隐藏发光描边
  }
})

//场景标注-05
// 创建一个CSS2渲染器CSS2DRenderer
const css2Renderer = new CSS2DRenderer();
//设置CSS2渲染器的大小
css2Renderer.setSize(window.innerWidth, window.innerHeight);
//设置CSS2渲染器的位置
css2Renderer.domElement.style.position = 'absolute';
//具体值根据canvas画布位置来定
css2Renderer.domElement.style.top = '0px';
//设置canvas画布鼠标事件的遮挡
css2Renderer.domElement.style.pointerEvents = 'none';
//添加到body
document.body.appendChild(css2Renderer.domElement);

//射线拾取第四步 后处理效果配置
//创建后处理对象
const composer = new EffectComposer(renderer);
//创建渲染器通道,场景和相机作为参数
const renderPass = new RenderPass(scene, camera);
//设置renderPass通道
composer.addPass(renderPass);
//创建outLinePass通道
const v2 = new THREE.Vector2(window.innerWidth, window.innerHeight);
const outlinePass = new OutlinePass(v2, scene, camera);
outlinePass.visibleEdgeColor.set(0x00ffff);
outlinePass.edgeThickness = 4;//描边宽度
outlinePass.edgeStrength = 6;//描边亮度
composer.addPass(outlinePass);
//05 创建伽马校正通道
const gammaPass = new ShaderPass(GammaCorrectionShader);
composer.addPass(gammaPass);
// 动画循环函数
function animation() {
  // console.log("carmera", camera.position)
  //场景标注-06 添加CSS2渲染器
  css2Renderer.render(scene,camera);
  const deltaTime = clock.getDelta()
  updatePlayer(deltaTime)
  // 后处理渲染
  composer.render();
  // renderer.render(scene, camera);
  requestAnimationFrame(animation);
}
animation();

//窗口自适应
window.addEventListener('resize', () => {
  // 更新摄像头
  camera.aspect = window.innerWidth / window.innerHeight;
  // 更新摄像机的投影矩阵
  camera.updateProjectionMatrix();
  // 更新渲染器
  renderer.setSize(window.innerWidth, window.innerHeight);
  // 设置渲染器的像素比
  renderer.setPixelRatio(window.devicePixelRatio);
  // 场景标注-07：窗口变化时更新CSS2渲染器尺寸
  css2Renderer.setSize(window.innerWidth, window.innerHeight);
});