import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'

declare global {
  type AliyunMapGeometry = Polygon | MultiPolygon

  interface AliyunMapProperties {
    name: string
    adcode: number
    level?: string
    center?: [number, number]
    centroid?: [number, number]
    childrenNum?: number
    parent?: {
      adcode: number
    }
    subFeatureIndex?: number
    acroutes?: number[]
    [key: string]: unknown
  }

  type AliyunGeoJSON = FeatureCollection<AliyunMapGeometry, AliyunMapProperties>
  type AliyunGeoFeature = Feature<AliyunMapGeometry, AliyunMapProperties>
}

export {}
