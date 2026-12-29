"use client"

import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import { corDoToken, familia, useFontesProntas } from "./cena"

/*
 * Cena do CTA 4: um ❯ de vidro grosso na frente do título e do laser. O
 * vidro refrata o que está atrás (o feixe entorta e abre em cor nas bordas)
 * e se inclina atrás do mouse.
 */

const CAMERA = 6
const FUNDO = -1.5

/** O ❯ extrudado, com chanfro para o vidro pegar luz nas bordas. */
function geometriaDoSinal() {
  const forma = new THREE.Shape()
  forma.moveTo(-0.85, 1.25)
  forma.lineTo(-0.2, 1.25)
  forma.lineTo(0.95, 0)
  forma.lineTo(-0.2, -1.25)
  forma.lineTo(-0.85, -1.25)
  forma.lineTo(0.3, 0)
  forma.closePath()
  const geometria = new THREE.ExtrudeGeometry(forma, {
    bevelEnabled: true,
    bevelSegments: 16,
    bevelSize: 0.16,
    bevelThickness: 0.3,
    curveSegments: 4,
    depth: 0.4,
  })
  geometria.center()
  return geometria
}

/** Corta o título em duas linhas quando ele não cabe numa só. */
function linhasDoTitulo(pincel: CanvasRenderingContext2D, titulo: string) {
  const largura = pincel.canvas.width * 0.88
  const altura = pincel.canvas.height
  const fonte = familia("--font-geist")
  // eslint-disable-next-line no-param-reassign -- medir pede a fonte no pincel
  pincel.font = `600 100px ${fonte}`
  const uma = Math.min(
    altura * 0.24,
    (100 * largura) / pincel.measureText(titulo).width,
  )
  const corte = titulo.lastIndexOf(" ")
  if (uma > altura * 0.13 || corte < 0)
    return { linhas: [titulo], tamanho: uma }
  const linhas = [titulo.slice(0, corte), titulo.slice(corte + 1)]
  const maior = Math.max(...linhas.map((l) => pincel.measureText(l).width))
  return { linhas, tamanho: Math.min(altura * 0.2, (100 * largura) / maior) }
}

/** O fundo que o vidro refrata: o feixe de laser e o título. */
function desenharFundo(tela: HTMLCanvasElement, titulo: string) {
  const pincel = tela.getContext("2d")
  if (!pincel) return
  const { height: altura, width: largura } = tela
  const meio = largura / 2
  // Uma luz vinho atrás do sinal: é ela que o vidro acende e entorta.
  const halo = pincel.createRadialGradient(
    meio,
    altura / 2,
    0,
    meio,
    altura / 2,
    altura * 0.42,
  )
  halo.addColorStop(0, corDoToken("vinho"))
  halo.addColorStop(1, "transparent")
  pincel.globalAlpha = 0.55
  pincel.fillStyle = halo
  pincel.fillRect(0, 0, largura, altura)
  pincel.globalAlpha = 1
  const feixe = pincel.createLinearGradient(0, 0, 0, altura)
  feixe.addColorStop(0, "transparent")
  feixe.addColorStop(0.45, corDoToken("vinho-claro"))
  feixe.addColorStop(1, "transparent")
  pincel.shadowColor = corDoToken("vinho")
  pincel.shadowBlur = largura * 0.02
  pincel.fillStyle = feixe
  pincel.fillRect(meio - largura * 0.002, 0, largura * 0.004, altura)
  const { linhas, tamanho } = linhasDoTitulo(pincel, titulo)
  pincel.font = `600 ${tamanho}px ${familia("--font-geist")}`
  pincel.letterSpacing = `${-tamanho * 0.03}px`
  pincel.textAlign = "center"
  pincel.textBaseline = "middle"
  pincel.shadowBlur = 0
  pincel.fillStyle = corDoToken("foreground")
  linhas.forEach((linha, i) => {
    const y = altura / 2 + (i - (linhas.length - 1) / 2) * tamanho * 1.02
    pincel.fillText(linha, meio, y)
  })
}

function Fundo({ titulo }: { titulo: string }) {
  const { gl, size, viewport } = useThree()
  const material = useRef<THREE.MeshBasicMaterial>(null)
  const plano = viewport.getCurrentViewport(undefined, [0, 0, FUNDO])
  const textura = useMemo(() => {
    const tela = document.createElement("canvas")
    const escala = Math.min(gl.getPixelRatio(), 2)
    tela.width = size.width * escala
    tela.height = size.height * escala
    desenharFundo(tela, titulo)
    const nova = new THREE.CanvasTexture(tela)
    nova.colorSpace = THREE.SRGBColorSpace
    return nova
  }, [gl, size.width, size.height, titulo])
  useEffect(() => () => textura.dispose(), [textura])
  useFrame((_, delta) => {
    const atual = material.current
    if (atual) atual.opacity = THREE.MathUtils.damp(atual.opacity, 1, 2, delta)
  })
  return (
    <mesh position={[0, 0, FUNDO]}>
      <planeGeometry args={[plano.width, plano.height]} />
      <meshBasicMaterial
        ref={material}
        map={textura}
        opacity={0}
        toneMapped={false}
        transparent
      />
    </mesh>
  )
}

function Sinal() {
  const malha = useRef<THREE.Mesh>(null)
  const geometria = useMemo(() => geometriaDoSinal(), [])
  const { viewport } = useThree()
  const tamanho = Math.min(0.62, viewport.width / 9)
  // O vidro amostra o que está atrás; sem isto, o vazio sai preto.
  const fundo = useMemo(() => new THREE.Color(corDoToken("background")), [])
  useFrame(({ clock, pointer }, delta) => {
    const sinal = malha.current
    if (!sinal) return
    const t = clock.elapsedTime
    const y = Math.sin(t * 0.45) * 0.5 + pointer.x * 0.5
    sinal.rotation.y = THREE.MathUtils.damp(sinal.rotation.y, y, 3, delta)
    sinal.rotation.x = THREE.MathUtils.damp(
      sinal.rotation.x,
      -pointer.y * 0.3,
      3,
      delta,
    )
    sinal.position.y = Math.sin(t * 0.8) * 0.06
    const escala = THREE.MathUtils.damp(sinal.scale.x, tamanho, 2.5, delta)
    sinal.scale.setScalar(escala)
  })
  return (
    <mesh ref={malha} geometry={geometria} scale={tamanho * 0.7}>
      <MeshTransmissionMaterial
        anisotropicBlur={0.1}
        background={fundo}
        chromaticAberration={0.14}
        distortion={0.12}
        distortionScale={0.4}
        ior={1.45}
        resolution={768}
        roughness={0}
        samples={6}
        temporalDistortion={0.05}
        thickness={1.1}
      />
    </mesh>
  )
}

function Luzes() {
  const vinho = useMemo(() => corDoToken("vinho-claro"), [])
  return (
    <Environment resolution={256}>
      <Lightformer
        intensity={4}
        position={[0, 4, 3]}
        rotation-x={Math.PI / 2}
        scale={[10, 1, 1]}
      />
      <Lightformer
        color={vinho}
        intensity={5}
        position={[-4, 0, 2]}
        rotation-y={Math.PI / 2}
        scale={[1, 8, 1]}
      />
      <Lightformer form="ring" intensity={1.2} position={[0, 0, 6]} scale={4} />
      <Lightformer
        intensity={1.5}
        position={[4, -1, 2]}
        rotation-y={-Math.PI / 2}
        scale={[1, 4, 1]}
      />
    </Environment>
  )
}

export default function CenaVidro({
  ativa,
  titulo,
}: {
  ativa: boolean
  titulo: string
}) {
  const pronta = useFontesProntas()
  return (
    <Canvas
      aria-hidden
      camera={{ fov: 35, position: [0, 0, CAMERA] }}
      className="touch-pan-y"
      dpr={[1, 1.75]}
      frameloop={ativa ? "always" : "never"}
      gl={{ alpha: true, antialias: true }}
    >
      {pronta ? <Fundo titulo={titulo} /> : null}
      <Sinal />
      <Luzes />
    </Canvas>
  )
}
