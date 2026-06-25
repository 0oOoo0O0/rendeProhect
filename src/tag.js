import {CSS2DObject} from 'three/addons/renderers/CSS2DRenderer.js';
const div =document.getElementById('tag');
div.style.top='-161px';
//转换HTML元素为CSS2D对象
const tag= new CSS2DObject(div);
export default tag;