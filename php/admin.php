<?php
declare(strict_types=1);

require_once "controladorAdmin.php";

$controlador = new ControladorAdmin();
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>

<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Administración</title>
    <link rel="icon" href="../multimedia/favicon.ico" />
    <meta name="author" content="Diego Díaz Luis" />
    <meta name="description" content="Documento admin.php del proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css" />
    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>

<body id="top">
    <!-- contenido de admin.php -->
    <header>
        <h1><a href="../index.html">LaVuelta2026</a></h1>

        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
        <nav>
            <a href="../index.html" title="Página principal">Inicio</a>
            <a href="../ciclista.html" title="Información personal y resultados del ciclista">Ciclista</a>
            <a href="../equipo.html" title="Información del equipo del ciclista">Equipo</a>
            <a href="../etapa.html" title="Detalles y recorrido de la etapa">Etapa</a>
            <a href="../meteorologia.html" title="Previsión del tiempo para la etapa">Meteorología</a>
            <a href="../clasificaciones.php" title="Tablas de clasificaciones generales">Clasificaciones</a>
            <a href="../juegos.html" title="Juego de preguntas sobre la etapa">Juegos</a>
            <a href="../ayuda.html" title="Ayuda sobre las secciones del sitio web">Ayuda</a>
        </nav>
    </header>

    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda">
                <img src="../multimedia/buscador.png"
                    alt="icono lupa"
                    width="16"
                    height="16" />
            </label>

            <input type="search"
                id="busqueda"
                aria-label="Buscar"
                placeholder="Buscar…" />
        </search>

        <a href="admin.php" aria-current="page" title="Acceder a la administración">
            <img src="../multimedia/admin.png" alt="icono admin" width="16" height="16" />
            Admin
        </a>
    </div>

    <nav aria-label="migas">
        <ol>
            <li><a href="../index.html">Inicio</a></li>
            <li>>></li>
            <li>Administración</li>
        </ol>
    </nav>

    <main>
        <?= $contenidoMain ?>
    </main>

    <footer>
        <p>Diego Díaz Luis</p>
        <address>
            <a href="mailto:UO305960@uniovi.es">UO305960@uniovi.es</a>
        </address>
    </footer>

</body>
</html>