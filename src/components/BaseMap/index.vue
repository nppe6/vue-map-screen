<!--
 - @author  xiaofangqing <xiao2313667401@163.com>
 - @date    2026/06/04 09:24
 -->

<script setup lang="ts">
import * as d3 from 'd3'
import * as THREE from 'three'
import { CSS2DObject, CSS2DRenderer, OrbitControls } from 'three/examples/jsm/Addons.js'
import { useGet } from '@/utils/request'

const container = ref<HTMLDivElement>()

// 根据一圈经纬度边界点创建拉伸后的 3D 地图面。
const createMesh = (data: Array<any>, color: string | number, depth?: number) => {
  const shape = new THREE.Shape()

  data.forEach((item, idx) => {
    // 经纬度 变成 平面的坐标
    const [x, y] = offsetXY(item) as any

    // 第一个点是 起点 后面的 连成一个边界
    if (idx === 0) shape.moveTo(x, -y)
    else shape.lineTo(x, -y)
  })

  const extrudeSetting = {
    depth,
    bevelEnabled: false,
  }

  const materialSettings = {
    color, // 颜色
    emissive: 0x000000, // 自发光颜色
    roughness: 0.45, // 表面粗糙度
    metalness: 0.8, // 金属质感
    transparent: true, // 是否允许透明
    side: THREE.DoubleSide, // 正反两面都显示
  }

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSetting)
  const material = new THREE.MeshStandardMaterial(materialSettings)
  const mesh = new THREE.Mesh(geometry, material)

  return mesh
}

// 将边界坐标点 转换为 平面的 边界线
const createLine = (data: Array<any>, depth: number) => {
  const points = [] as Array<any>
  data.forEach((item) => {
    const [x, y] = offsetXY(item) as any

    // 将三维坐标点 存储起来
    points.push(new THREE.Vector3(x, -y, 0))
  })

  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
  const uplineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff })
  const downlineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff })

  const upLine = new THREE.Line(lineGeometry, uplineMaterial)
  const downLine = new THREE.Line(lineGeometry, downlineMaterial)

  downLine.position.z = -0.0001
  upLine.position.z = depth + 0.0001

  return [upLine, downLine]
}

const setCenter = (map: THREE.Object3D) => {
  map.rotation.x = -Math.PI / 2

  const box = new THREE.Box3().setFromObject(map)
  const center = box.getCenter(new THREE.Vector3())
  const offset = [0, 0] as Array<any>

  map.position.x = map.position.x - center.x - offset[0]
  map.position.z = map.position.z - center.z - offset[1]
}

const offsetXY = d3.geoMercator()

const createMap = (data: AliyunGeoJSON) => {
  const map = new THREE.Object3D()

  // 先将第一个区域的内容 作为一个中心点
  const center = data.features[0]?.properties.centroid
  offsetXY.center(center!).translate([0, 0])

  // 进行遍历 将每一个行政区块的内容 feature 分别创建图块 边线 文字 图标
  data.features.forEach((feature) => {
    // 单个行政区的容器
    const unit = new THREE.Object3D()

    // feature 里面的 properties 保留中心点 geometry 边界坐标
    const { centroid, center, name } = feature.properties
    const { coordinates, type } = feature.geometry

    const point = centroid || center || [0, 0]
    const color = new THREE.Color(`hsl(
      ${233},
      ${Math.random() * 30 + 55}%,
      ${Math.random() * 30 + 55}%)`).getHex()

    // 每个行政区划 随机一点高度 产生一定的落差感
    const depth = Math.random() * 0.3 + 0.3

    coordinates.forEach((coordinate) => {
      if (type === 'MultiPolygon') coordinate.forEach((item) => fn(item))

      function fn(coordinate: any) {
        unit.name = name

        const mesh = createMesh(coordinate, color, depth)
        const line = createLine(coordinate, depth)
        unit.add(mesh, ...line)
      }
    })

    map.add(unit)

    setCenter(map)
  })
  return map
}

const getMapData = async (scene: THREE.Scene) => {
  const data = await fetch('/geojson/areas_v3/bound/360000_full.json').then(
    (res) => res.json() as Promise<AliyunGeoJSON>,
  )

  const map = createMap(data)
  scene.add(map)
}

tryOnMounted(async () => {
  await nextTick()
  const { clientWidth, clientHeight } = container.value as HTMLDivElement
  // 1、搭建舞台场景
  const scene = new THREE.Scene()

  // 2、坐标系辅助线
  const axesHelper = new THREE.AxesHelper(5)
  scene.add(axesHelper)

  // 2、创建灯光
  const ambientLight = new THREE.AmbientLight(0xd4e7fd, 4)
  scene.add(ambientLight)

  // 平行光 模拟四面八方映射过来的光
  const directionalLight = new THREE.DirectionalLight(0xe8eaeb, 0.2)
  directionalLight.position.set(0, 10, 5)
  // 复制一盏和 directionalLight 一样颜色、强度的灯
  const directionalLight2 = directionalLight.clone()
  directionalLight2.position.set(0, 10, -5)
  const directionalLight3 = directionalLight.clone()
  directionalLight3.position.set(5, 10, 0)
  const directionalLight4 = directionalLight.clone()
  directionalLight4.position.set(-5, 10, 0)
  scene.add(directionalLight)
  scene.add(directionalLight2)
  scene.add(directionalLight3)
  scene.add(directionalLight4)

  // 3、创建相机
  const camera = new THREE.PerspectiveCamera(75, clientWidth / clientHeight, 0.1, 1000)
  camera.position.y = 8
  camera.position.x = 8

  // 渲染器 渲染舞台效果和内容 alpha: true 表示背景内容透明 可以看见透过去的颜色
  const renderer = new THREE.WebGLRenderer({ alpha: true })
  renderer.setSize(clientWidth, clientHeight)
  container.value?.appendChild(renderer.domElement)

  // 4、相机控制器
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.update()

  const animate = () => {
    requestAnimationFrame(animate)
    controls.update()

    renderer.render(scene, camera)
  }

  animate()

  getMapData(scene)
})
</script>

<template>
  <div ref="container" class="w-full h-full" />
</template>

<style lang="scss" scoped></style>
