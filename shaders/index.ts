/** Central GLSL registry. `#include <noise>` is resolved here; three.js chunks are left intact. */
import noise from "./noise.glsl";
import skyVert from "./sky.vert";
import skyFrag from "./sky.frag";
import flagVert from "./flag.vert";
import flagFrag from "./flag.frag";
import basicVert from "./basic.vert";
import goldFoilFrag from "./goldFoil.frag";
import flameVert from "./flame.vert";
import flameFrag from "./flame.frag";
import mistFrag from "./mist.frag";
import petalsVert from "./petals.vert";
import petalsFrag from "./petals.frag";
import antarpatVert from "./antarpat.vert";
import antarpatFrag from "./antarpat.frag";
import pageCurlVert from "./pageCurl.vert";
import parchmentFrag from "./parchment.frag";
import rangoliFrag from "./rangoli.frag";
import waterFrag from "./water.frag";
import fireworksVert from "./fireworks.vert";
import fireworksFrag from "./fireworks.frag";
import transitionFrag from "./transition.frag";

const inc = (src: string) => src.replace(/#include <noise>/g, noise);

export const glsl = {
  sky: { vertexShader: skyVert, fragmentShader: skyFrag },
  flag: { vertexShader: flagVert, fragmentShader: flagFrag },
  goldFoil: { vertexShader: basicVert, fragmentShader: goldFoilFrag },
  flame: { vertexShader: flameVert, fragmentShader: flameFrag },
  mist: { vertexShader: basicVert, fragmentShader: inc(mistFrag) },
  petals: { vertexShader: petalsVert, fragmentShader: petalsFrag },
  antarpat: { vertexShader: antarpatVert, fragmentShader: antarpatFrag },
  parchment: { vertexShader: pageCurlVert, fragmentShader: inc(parchmentFrag) },
  rangoli: { vertexShader: basicVert, fragmentShader: rangoliFrag },
  water: { vertexShader: basicVert, fragmentShader: inc(waterFrag) },
  fireworks: { vertexShader: fireworksVert, fragmentShader: fireworksFrag },
  transition: { fragmentShader: inc(transitionFrag) },
};
