// node tests/model.cjs
const fs=require('node:fs');
const assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../public/model.js','utf8');
const {catalog,size,validate}=new Function(source+'\nreturn {catalog,size,validate}')();
const base={width:10,height:10};
const place=(kind,other={})=>({kind,x:0,y:0,...other});
const many=(...objects)=>({objects});
function pass(data) {
  const map=validate({...base,...data});
  assert.deepEqual(validate(JSON.parse(JSON.stringify(map))),map);
  return map;
}
function fail(data) {assert.throws(()=>validate({...base,...data}), Error)}
assert.equal(catalog.length,281);
assert.equal(new Set(catalog.map(i=>i.kind)).size,281);
for (const item of catalog) {
  assert.equal(item.variants.length,3);
  for(let rotation=0;rotation<4;rotation++) {
    const o=place(item.kind,{rotation,variant:rotation%3});
    const [width,height]=size(o);
    assert.deepEqual([width,height],rotation%2?[item.h,item.w]:[item.w,item.h]);
    pass({width,height,objects:[o]});
    fail({width,height,objects:[{...o,x:1}]});
  }
}
const example =
{
  "name": "Дом у переправы",
  "width": 12,
  "height": 8,
  "checkerboard": true,
  "cells": {
    "0,0": "#537449", "1,0": "#537449", "2,0": "#537449",
    "0,1": "#537449", "1,1": "#537449", "2,1": "#537449",
    "0,2": "#537449", "1,2": "#537449", "2,2": "#537449",
    "7,5": "#b59561", "7,6": "#b59561", "7,7": "#b59561",
    "11,0": "#386e94", "11,1": "#386e94", "11,2": "#386e94",
    "11,3": "#386e94", "11,4": "#386e94", "11,5": "#386e94",
    "11,6": "#386e94", "11,7": "#386e94"
  },
  "walls": [
    {"x1":4,"y1":1,"x2":10,"y2":1},
    {"x1":4,"y1":1,"x2":4,"y2":6},
    {"x1":10,"y1":1,"x2":10,"y2":6},
    {"x1":4,"y1":6,"x2":7,"y2":6},
    {"x1":8,"y1":6,"x2":10,"y2":6}
  ],
  "objects": [
    {"kind":"tree","x":0,"y":0,"blocked":true,"variant":1},
    {"kind":"bed","x":4,"y":1,"rotation":1},
    {"kind":"table","x":6,"y":2,"blocked":true},
    {"kind":"plate","x":6,"y":2},
    {"id":"box","kind":"chest","x":9,"y":1,"blocked":true,"description":"На крышке вырезан ворон.","storage":true}
  ],
  "thickWalls": [{"x":11,"y":0}],
  "difficultTerrain": [{"x":11,"y":1},{"x":11,"y":2}],
  "hazards": [{"x":8,"y":1,"kind":"snare"},{"x":2,"y":5,"kind":"fire"}],
  "cellNotes": {"7,5":"Под половицей лежит ключ."},
  "placeLabels": [{"x":5,"y":3,"name":"Дом лодочника"}]
};
pass(example);
assert.equal(pass({tokens:[],id:'abc'}).tokens,undefined);
assert.equal(pass({thickWalls:[{x:0,y:0},{x:0,y:0}]}).thickWalls.length,1);
for(const v of [1,100]) pass({width:v,height:v});
for(const v of [0,-1,101,1.2,'2',null,undefined,true]) fail({width:v});
for(const key of ['00,0','-1,0','0,10',' 0,0','1.5,0','__proto__']) fail({cells:{[key]:'#000000'}});
for(const color of [null,0,'','#fff','#11223344','red']) fail({cells:{'0,0':color}});
fail({cellNotes:{'0,0':'а'.repeat(2001)}});
pass({walls:[{x1:10,y1:10,x2:10,y2:0}]});
for(const [x2,y2] of [[1,1],[0,0],[11,0]]) fail({walls:[{x1:0,y1:0,x2,y2}]});
for(const kind of ['spikes','snare','fire','poison','acid','lava']) pass({hazards:[place(kind,{triggered:true})]});
fail({hazards:[place('snare'),place('acid')]});
fail({hazards:[place('unknown')]});
fail(many(place('unknown')));
fail(many(place('tree',{id:'object-2'}),place('plate',{x:4})));
for(const fields of [{rotation:4},{variant:3},{storage:'true'},{blocked:1},{description:'x'.repeat(12001)}]) fail(many(place('tree',fields)));
const dish=place('plate'),deco=place('dec-ink');
for (const kind of ['table','workbench']) {
  const furniture=place(kind);
  pass(many(dish,deco,furniture));
  pass(many(furniture,dish,deco));
  fail(many(dish,furniture,dish));
  fail(many(dish,furniture,furniture));
}
fail(many(place('tree'),dish));
pass(many(...Array(1000).fill(deco)));
fail(many(...Array(1001).fill(deco)));
fail(many(...Array(100).fill({...deco,description:'я'.repeat(11000)})));
console.log('OK • example, 281 kinds × 4 rotations, constraints and JSON round trips');
