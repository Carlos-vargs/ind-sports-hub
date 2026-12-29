<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="ind-maintenance" content="true">
    <meta name="color-scheme" content="light dark">
    <title>Mantenimiento · Sistema Deportivo IND</title>
    <style>
        :root{font-family:system-ui,sans-serif;color:#172033;background:#fff;color-scheme:light}
        *{box-sizing:border-box}body{margin:0}header{padding:20px 28px;border-bottom:1px solid #e2e8f0}header img{height:40px}
        main{min-height:80vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 20px}
        main img{width:200px;max-width:100%;height:auto}h1{font-size:24px;margin:24px 0 12px}p{max-width:430px;line-height:1.7;color:#64748b;margin:0}button{margin-top:24px;padding:12px 20px;border:0;border-radius:8px;background:#f59b32;color:#172033;font:inherit;font-weight:600;cursor:pointer}button:focus-visible{outline:3px solid #64748b;outline-offset:4px}
        @media(prefers-color-scheme:dark){main img{filter:invert(1) hue-rotate(180deg)}:root{background:#101827;color:#f8fafc;color-scheme:dark}header{border-color:#334155}p{color:#a7b5c8}}
        html.dark main img{filter:invert(1) hue-rotate(180deg)}
        html.dark{background:#101827;color:#f8fafc;color-scheme:dark}html.dark header{border-color:#334155}html.dark p{color:#a7b5c8}
        html.light main img{filter:none}
        html.light{background:#fff;color:#172033;color-scheme:light}html.light header{border-color:#e2e8f0}html.light p{color:#64748b}
    </style>
    <script>try{const t=localStorage.getItem('ind-sports-hub-theme');if(t==='dark'||t==='light')document.documentElement.classList.add(t)}catch{}</script>
</head>
<body>
    <header><img src="/logo-ind.png" alt="Instituto Nicaragüense de Deportes"></header>
    <main>
        <img src="/images/status/maintenance.svg" alt="" width="500" height="487">
        <h1>Estamos en mantenimiento</h1>
        <p>Estamos realizando mejoras en el sistema. Vuelve a intentarlo en unos minutos.</p>
        <button type="button" onclick="window.location.reload()">Volver a comprobar</button>
    </main>
</body>
</html>
