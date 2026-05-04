import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Group, AmbientLight, DirectionalLight, PointLight } from 'three'
import { usePlayersStore } from '@/stores/players'
import { watch } from 'vue'
import { gsap } from 'gsap'

export default class ThreePlayers {
  constructor() {
    this.object3D = new Group()
    this.loader = new GLTFLoader()

    this.playersGroup = new Group()
    this.object3D.add(this.playersGroup)

    this.lights = new Group()
    this.setupLights()
    this.object3D.add(this.lights)

    this._yOffset = -10
    this._yOffsetTarget = -10
    this.object3D.position.y = this._yOffset

    this.models = new Map()
    this.activeModel = null
    this.activeModelId = null

    this.playersStore = usePlayersStore()

    // Watch for player selection changes
    watch(
      () => this.playersStore.selectedPlayerId,
      (id) => {
        if (id) this.updatePlayer(id)
      },
      { immediate: true },
    )
  }

  setupLights() {
    const ambient = new AmbientLight(0xffffff, 1.5)
    this.lights.add(ambient)

    const directional = new DirectionalLight(0xffffff, 2.5)
    directional.position.set(5, 10, 7.5)
    this.lights.add(directional)

    const directional2 = new DirectionalLight(0xffffff, 1.5)
    directional2.position.set(-5, 5, -5)
    this.lights.add(directional2)

    const point = new PointLight(0xffffff, 10, 10)
    point.position.set(0, 0, 5)
    this.lights.add(point)
  }

  async updatePlayer(id) {
    if (this.activeModelId === id) return

    const player = this.playersStore.allPlayers.find((p) => p.id === id)
    if (!player) return

    let modelUrl
    modelUrl = new URL(`../../assets/modelos/${player.model}`, import.meta.url).href

    if (this.models.has(id)) {
      this.showPlayer(id)
    } else {
      await this.loadPlayer(id, modelUrl)
    }
  }

  async loadPlayer(id, url) {
    try {
      console.log(`[ThreePlayers] Loading model for ${id} from ${url}`)
      const gltf = await this.loader.loadAsync(url)
      console.log(`[ThreePlayers] Model loaded: ${id}`)
      const model = gltf.scene

      // Adjust model: center it and scale it
      model.scale.setScalar(2.7)
      model.position.set(0, 0, 0)

      this.models.set(id, model)
      this.showPlayer(id)
    } catch (err) {
      console.error(`[ThreePlayers] Failed to load player ${id}:`, err)
    }
  }

  showPlayer(id) {
    const model = this.models.get(id)
    if (!model) {
      console.warn(`[ThreePlayers] No model found for ${id}`)
      return
    }

    if (this.activeModel) {
      this.playersGroup.remove(this.activeModel)
    }

    this.activeModel = model
    this.activeModelId = id
    this.playersGroup.add(model)

    // Rise up effect
    model.position.y = -2.0 // Start below
    gsap.to(model.position, {
      y: 0, // Final position (centered)
      duration: 0.8,
      ease: 'power2.out',
    })

    // Reset rotation
    this.activeModel.rotation.set(0, 0, 0)
  }

  ascend() {
    gsap.killTweensOf(this.object3D.position)
    gsap.to(this.object3D.position, {
      y: 0,
      duration: 1.5,
      ease: 'power2.out',
      delay: 0.2,
    })
  }

  descend() {
    gsap.killTweensOf(this.object3D.position)
    gsap.to(this.object3D.position, {
      y: -10,
      duration: 1,
      ease: 'power2.in',
    })
  }

  update(delta) {
    if (this.activeModel) {
      this.activeModel.rotation.y += delta * 0.2
    }
  }

  dispose() {
    this.models.forEach((model) => {
      model.traverse((node) => {
        if (node.isMesh) {
          node.geometry.dispose()
          if (node.material.isMaterial) {
            node.material.dispose()
          } else if (Array.isArray(node.material)) {
            node.material.forEach((m) => m.dispose())
          }
        }
      })
    })
  }
}
