import { corDoToken } from "./cena"

/*
 * O fundo do CTA 7: um tecido de seda vinho que ondula devagar, iluminado
 * por uma luz que passeia, e que se abre um pouco em volta do mouse. Um
 * shader de tela cheia em WebGL 2, sem biblioteca: um triângulo só.
 */

const VERTICE = `#version 300 es
in vec2 ponto;
void main() { gl_Position = vec4(ponto, 0.0, 1.0); }`

const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 uTela;
uniform float uTempo;
uniform float uRolagem;
uniform vec2 uMouse;
uniform vec3 uFundo;
uniform vec3 uVinho;
uniform vec3 uClaro;
out vec4 cor;

float altura(vec2 p, float t) {
  p.y += 0.25 * sin(p.x * 0.8 + t * 0.7);
  float h = sin(p.x * 1.6 + p.y * 1.2 + sin(p.y * 1.4 - t * 0.6) * 1.3 + t * 0.5) * 0.55;
  h += sin(p.x * 0.7 - p.y * 2.1 + t * 0.35) * 0.35;
  h += sin((p.x + p.y) * 3.3 - t * 0.8) * 0.06;
  return h;
}

float grao(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float escala = 2.4 / uTela.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * uTela) * escala;
  vec2 m = (uMouse - 0.5 * uTela) * escala;
  vec2 dm = p - m;
  p += dm * 0.35 * exp(-dot(dm, dm) * 3.0);
  float t = uTempo * 0.35 + uRolagem;
  float h = altura(p, t);
  vec2 g = vec2(altura(p + vec2(0.01, 0.0), t) - h, altura(p + vec2(0.0, 0.01), t) - h) / 0.01;
  vec3 n = normalize(vec3(-g * 0.55, 1.0));
  vec3 luz = normalize(vec3(-0.5 + 0.35 * sin(t * 0.4), 0.7, 0.6));
  float difusa = max(dot(n, luz), 0.0);
  float brilho = pow(max(dot(n, normalize(luz + vec3(0.0, 0.0, 1.0))), 0.0), 36.0);
  vec3 c = mix(uFundo, uVinho, smoothstep(0.15, 1.0, difusa) * 0.85);
  c += uClaro * brilho * 0.38;
  float v = gl_FragCoord.y / uTela.y;
  c = mix(uFundo, c, smoothstep(0.0, 0.2, v) * smoothstep(1.0, 0.75, v));
  c += (grao(gl_FragCoord.xy + fract(uTempo) * 100.0) - 0.5) * 0.03;
  cor = vec4(c, 1.0);
}`

function rgb(token: string): [number, number, number] {
  const [r = 0, g = 0, b = 0] = (corDoToken(token).match(/\d+/g) ?? []).map(
    (n) => Number(n) / 255,
  )
  return [r, g, b]
}

function compilar(
  gl: WebGL2RenderingContext,
  [tipo, codigo]: [number, string],
) {
  const shader = gl.createShader(tipo)
  if (!shader) return null
  gl.shaderSource(shader, codigo)
  gl.compileShader(shader)
  return shader
}

/** Monta o programa, o triângulo que cobre a tela e as cores do tema. */
function programa(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram()
  const v = compilar(gl, [gl.VERTEX_SHADER, VERTICE])
  const f = compilar(gl, [gl.FRAGMENT_SHADER, FRAGMENTO])
  if (!v || !f) return null
  gl.attachShader(prog, v)
  gl.attachShader(prog, f)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const ponto = gl.getAttribLocation(prog, "ponto")
  gl.enableVertexAttribArray(ponto)
  gl.vertexAttribPointer(ponto, 2, gl.FLOAT, false, 0, 0)
  gl.uniform3fv(gl.getUniformLocation(prog, "uFundo"), rgb("card"))
  gl.uniform3fv(gl.getUniformLocation(prog, "uVinho"), rgb("vinho"))
  gl.uniform3fv(gl.getUniformLocation(prog, "uClaro"), rgb("vinho-claro"))
  return {
    mouse: gl.getUniformLocation(prog, "uMouse"),
    rolagem: gl.getUniformLocation(prog, "uRolagem"),
    tela: gl.getUniformLocation(prog, "uTela"),
    tempo: gl.getUniformLocation(prog, "uTempo"),
  }
}

/** O mouse em pixels do canvas, com o y para cima, como o shader espera. */
function rastrearMouse(tela: HTMLCanvasElement) {
  const alvo = { x: 0.5, y: 0.5 }
  const atual = { x: 0.5, y: 0.5 }
  const mover = (e: PointerEvent) => {
    const caixa = tela.getBoundingClientRect()
    alvo.x = (e.clientX - caixa.left) / caixa.width
    alvo.y = 1 - (e.clientY - caixa.top) / caixa.height
  }
  const area = tela.parentElement
  area?.addEventListener("pointermove", mover)
  const passo = () => {
    atual.x += (alvo.x - atual.x) * 0.06
    atual.y += (alvo.y - atual.y) * 0.06
    return atual
  }
  return { parar: () => area?.removeEventListener("pointermove", mover), passo }
}

/**
 * Liga a seda no canvas. Só desenha enquanto a seção aparece na tela; a
 * resolução fica em até 1,5x, que a seda é macia e não pede mais. `rolar`
 * adianta o tecido conforme a página rola.
 */
export function iniciarSeda(tela: HTMLCanvasElement) {
  const gl = tela.getContext("webgl2", { alpha: false, antialias: false })
  const locais = gl ? programa(gl) : null
  if (!gl || !locais) return { parar: () => undefined, rolar: () => undefined }
  const mouse = rastrearMouse(tela)
  let quadro = 0
  let rolagem = 0
  const desenhar = (agora: number) => {
    const escala = Math.min(devicePixelRatio, 1.5)
    const l = Math.round(tela.clientWidth * escala)
    const a = Math.round(tela.clientHeight * escala)
    if (tela.width !== l || tela.height !== a)
      // eslint-disable-next-line no-param-reassign -- o canvas segue a caixa
      [tela.width, tela.height] = [l, a]
    gl.viewport(0, 0, l, a)
    const { x, y } = mouse.passo()
    gl.uniform2f(locais.tela, l, a)
    gl.uniform2f(locais.mouse, x * l, y * a)
    gl.uniform1f(locais.tempo, agora / 1000)
    gl.uniform1f(locais.rolagem, rolagem)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    quadro = requestAnimationFrame(desenhar)
  }
  const observador = new IntersectionObserver(([entrada]) => {
    cancelAnimationFrame(quadro)
    if (entrada?.isIntersecting) quadro = requestAnimationFrame(desenhar)
  })
  observador.observe(tela)
  const parar = () => {
    cancelAnimationFrame(quadro)
    observador.disconnect()
    // Sem loseContext: no dev o React monta duas vezes no mesmo canvas, e o
    // contexto perdido voltaria na segunda montagem.
    mouse.parar()
  }
  return {
    parar,
    rolar: (valor: number) => {
      rolagem = valor
    },
  }
}
