"use client";

import { useState } from "react";
import { useLang } from "./lang-provider";

const materials = [
  {
    id: "21k",
    coin: "21",
    fill: "radial-gradient(circle at 32% 28%, #ffeec0, #e3b652 55%, #b78c33)",
    width: "87.5%"
  },
  {
    id: "18k",
    coin: "18",
    fill: "radial-gradient(circle at 32% 28%, #fdf0cd, #ddb968 55%, #ad8c46)",
    width: "75%"
  },
  {
    id: "925",
    coin: "925",
    fill: "radial-gradient(circle at 32% 28%, #ffffff, #cfd3d8 55%, #9aa0a8)",
    width: "92.5%"
  }
];

export function MaterialGuide() {
  const { t } = useLang();
  const g = t.materialGuide;
  const [active, setActive] = useState(materials[0].id);

  return (
    <>
      <div className="material-tabs" role="tablist">
        {materials.map((material) => (
          <button
            className={active === material.id ? "active" : ""}
            key={material.id}
            onClick={() => setActive(material.id)}
            type="button"
          >
            {g.items[material.id].label}
          </button>
        ))}
      </div>
      {materials.map((material) => (
        <div className={`material-panel${active === material.id ? " active" : ""}`} key={material.id}>
          <div>
            <h3>{g.items[material.id].title}</h3>
            <p>{g.items[material.id].text}</p>
            <ul className="material-meta">
              <li><span>{g.purity}</span><b>{g.items[material.id].purity}</b></li>
              <li><span>{g.tone}</span><b>{g.items[material.id].tone}</b></li>
              <li><span>{g.best}</span><b>{g.items[material.id].best}</b></li>
            </ul>
            <div className="purity-bar"><i style={{ width: material.width }} /></div>
          </div>
          <div className="material-swatch">
            <div className="coin" style={{ background: material.fill }}>{material.coin}</div>
          </div>
        </div>
      ))}
    </>
  );
}
