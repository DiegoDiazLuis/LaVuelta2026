
class Etapa {

    constructor() {

        this.xml = null;
        this.documentoXML = null;

        this.selector = document.querySelector("#archivoXML");
        this.etiqueta = document.querySelector('label[for="archivoXML"]');

        if (this.selector) {
            this.selector.addEventListener("change",this.cargarArchivo.bind(this));
        }
    }

    cargarArchivo(evento) {

        const archivo = evento.target.files[0];

        if (!archivo) {
            return;
        }

        if (!archivo.name.toLowerCase().endsWith(".xml")) {
            alert("Selecciona un archivo XML.");
            return;
        }

        const lector = new FileReader();

        lector.onload = () => {

            this.xml = lector.result;
            this.procesarXML();

        };

        lector.onerror = () => {
            this.mostrarError("No se ha podido leer el archivo XML.");
        };

        lector.readAsText(archivo);
    }

    procesarXML() {

        const parser = new DOMParser();

        this.documentoXML = parser.parseFromString(this.xml,"application/xml");

        if (this.documentoXML.getElementsByTagName("parsererror").length > 0) {
            this.mostrarError("El archivo XML no tiene un formato válido.");
            return;
        }

        this.actualizarTitulo();

        this.generarInformacionGeneral();

        this.generarClasificaciones();

        this.generarMultimedia();

        this.generarAltimetria();

        this.cargadorKML = new CargadorKML();
        this.cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    obtenerElemento(nombre, contexto = this.documentoXML) {

        return contexto.getElementsByTagNameNS("http://www.uniovi.es",nombre)[0];
    }

    obtenerTexto(nombre, contexto = this.documentoXML) {

        const elemento = this.obtenerElemento(nombre, contexto);

        if (!elemento) {
            return "";
        }

        return elemento.textContent.trim();
    }

    obtenerRutaMultimedia(ruta) {

        if (ruta.startsWith("multimedia/")) {
            return ruta;
        }

        return `multimedia/${ruta}`;
    }

    formatearFecha(fecha) {

        if (!fecha) {
            return "";
        }

        const partes = fecha.split("-");

        if (partes.length !== 3) {
            return fecha;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    formatearTiempo(tiempo) {

        if (!tiempo) {
            return "No disponible";
        }

        const horas = tiempo.match(/(\d+)H/);
        const minutos = tiempo.match(/(\d+)M/);
        const segundos = tiempo.match(/(\d+)S/);

        let resultado = "";

        if (horas) {
            resultado += `${horas[1]} h `;
        }

        if (minutos) {
            resultado += `${minutos[1]} min `;
        }

        if (segundos) {
            resultado += `${segundos[1]} s`;
        }

        return resultado.trim() || tiempo;
    }

    obtenerCoordenadas(nombre) {

        const elemento = this.obtenerElemento(nombre);

        if (!elemento) {
            return "No disponibles";
        }

        const longitud = this.obtenerTexto("longitud_geo", elemento);

        const latitud = this.obtenerTexto("latitud_geo",elemento);

        const altitud = this.obtenerTexto("altitud_geo",elemento);

        return `Longitud: ${longitud}°, Latitud: ${latitud}°, Altitud: ${altitud} m`;
    }

    mostrarError(mensaje) {

        const parrafo = $("<p>")
            .attr("class", "error")
            .text(mensaje);

        $("main").append(parrafo);
    }

    actualizarTitulo() {

        const numero = this.obtenerTexto("numero");

        const salida = this.obtenerTexto("ciudad_salida");

        const llegada = this.obtenerTexto("ciudad_llegada");

        const fecha = this.formatearFecha(
            this.obtenerTexto("fecha")
        );

        $("main h2").text(
            `Etapa ${numero}: ${salida} a ${llegada} (${fecha})`
        );
    }


    generarInformacionGeneral() {

        const seccion = $("<section>");

        const titulo = $("<h3>").text("Datos");

        const lista = $("<ul>");

        const longitud = this.obtenerElemento("longitud_geo");

        const desnivel = this.obtenerElemento("desnivel");

        const tiempo = this.obtenerTexto("tiempo_ganador");

        const velocidad = this.obtenerElemento("velocidad_media");

        lista.append($("<li>").text(`Longitud: ${longitud.textContent} ${longitud.getAttribute("unidades")}`));

        lista.append($("<li>").text(`Desnivel: ${desnivel.textContent} ${desnivel.getAttribute("unidades")}`));

        lista.append($("<li>").text(`Tiempo del ganador: ${this.formatearTiempo(tiempo)}`));

        lista.append($("<li>").text(`Velocidad media: ${velocidad.textContent} ${velocidad.getAttribute("unidades")}`));

        lista.append($("<li>").text(`Coordenadas de salida: ${this.obtenerCoordenadas("coordenadas_salida")}`));

        lista.append($("<li>").text(`Coordenadas de llegada: ${this.obtenerCoordenadas("coordenadas_llegada")}`));

        const tituloReferencias = $("<h4>").text("Referencias");

        const listaReferencias = $("<ul>");

        const referencias = this.obtenerElemento("referencias");

        if (referencias) {

            $(referencias).find("referencia").each(function () {

                const direccion = $(this).text().trim();

                const enlace = $("<a>")
                    .attr("href", direccion)
                    .attr("target", "_blank")
                    .attr("rel", "noopener noreferrer")
                    .text(direccion);

                listaReferencias.append(
                    $("<li>").append(enlace)
                );

            });
        }

        seccion.append(titulo);
        seccion.append(lista);
        seccion.append(tituloReferencias);
        seccion.append(listaReferencias);

        $("main").append(seccion);
    }


    generarClasificaciones() {

        const seccion = $("<section>");

        const titulo = $("<h3>").text("Clasificaciones");

        seccion.append(titulo);

        this.generarUnaClasificacion(
            seccion,
            "clasificacion_etapa",
            "Clasificación de etapa",
            "ciclista"
        );

        this.generarUnaClasificacion(
            seccion,
            "clasificacion_general",
            "Clasificación general",
            "ciclista"
        );

        this.generarUnaClasificacion(
            seccion,
            "clasificacion_equipos",
            "Clasificación general por equipos",
            "equipo"
        );

        $("main").append(seccion);
    }

    generarUnaClasificacion(
        seccion,
        nombre,
        titulo,
        tipoElemento
    ) {

        const clasificacion = this.obtenerElemento(nombre);

        if (!clasificacion) {
            return;
        }

        const encabezado = $("<h4>").text(titulo);

        const lista = $("<ol>");

        Array.from(clasificacion.children).forEach(elemento => {

            if (elemento.localName !== tipoElemento) {
                return;
            }

            const posicion = this.obtenerTexto(
                "posicion",
                elemento
            );

            const nombreParticipante = this.obtenerTexto(
                "nombre",
                elemento
            );

            const tiempo = this.formatearTiempo(
                this.obtenerTexto("tiempo", elemento)
            );

            const diferenciaXML = this.obtenerTexto(
                "diferencia",
                elemento
            );

            let texto =
                `${nombreParticipante} - ${tiempo}`;

            if (diferenciaXML !== "") {
                texto += ` (+${this.formatearTiempo(diferenciaXML)})`;
            }

            lista.append(
                $("<li>").attr("value", posicion).text(texto)
            );

        });

        seccion.append(encabezado);
        seccion.append(lista);
    }


    generarMultimedia() {

        const descripciones = {
            "salida_vera.jpg": "Salida de la etapa en Vera",
            "subida_velefique.jpg": "Ascenso al Alto de Velefique",
            "meta_calar_alto.jpg": "Llegada a Calar Alto",
            "etapa12.mp4": "Resumen de la etapa 12 de La Vuelta 2026",
            "podcast_etapa12.mp3": "Podcast de la etapa 12 de La Vuelta 2026"
        };

        const seccion = $("<section>");

        const titulo = $("<h3>").text("Multimedia");

        seccion.append(titulo);


        const galeriaFotografias =
            this.obtenerElemento("galeria_fotografias");

        if (galeriaFotografias) {

            const tituloFotografias =
                $("<h4>").text("Fotografías");

            seccion.append(tituloFotografias);

            $(galeriaFotografias).find("fotografia").each(function () {

                const ruta = this.textContent.trim();

                const nombre = ruta.split("/").pop();
                const descripcion = descripciones[nombre] || nombre;


                const figura = $("<figure>");

                const imagen = $("<img>")
                    .attr("src", ruta.startsWith("multimedia/")
                        ? ruta
                        : `multimedia/${ruta}`)
                    .attr("alt", descripcion)
                    .attr("loading", "lazy");

                const pie = $("<figcaption>").text(descripcion);

                figura.append(imagen);
                figura.append(pie);

                seccion.append(figura);

            });
        }


        const galeriaVideos =
            this.obtenerElemento("galeria_videos");

        if (galeriaVideos) {

            const tituloVideos = $("<h4>").text("Vídeos");

            seccion.append(tituloVideos);

            $(galeriaVideos).find("video").each(function () {

                const ruta = this.textContent.trim();

                const nombre = ruta.split("/").pop();
                const descripcion = descripciones[nombre] || nombre;

                const video = $("<video>")
                    .attr("controls", true)
                    .attr("preload", "metadata")
                    .attr("width", 640)

                const fuente = $("<source>")
                    .attr(
                        "src",
                        ruta.startsWith("multimedia/")
                            ? ruta
                            : `multimedia/${ruta}`
                    )
                    .attr("type", "video/mp4");

                video.append(fuente);

                seccion.append(
                    $("<p>").text(descripcion)
                );

                seccion.append(video);

            });
        }


        const galeriaSonidos =
            this.obtenerElemento("galeria_sonidos");

        if (galeriaSonidos) {

            const tituloAudios = $("<h4>").text("Audios");

            seccion.append(tituloAudios);

            $(galeriaSonidos).find("sonido").each(function () {

                const ruta = this.textContent.trim();

                const nombre = ruta.split("/").pop();
                const descripcion = descripciones[nombre] || nombre;

                const audio = $("<audio>")
                    .attr("controls", true)
                    .attr("preload", "metadata");

                const fuente = $("<source>")
                    .attr(
                        "src",
                        ruta.startsWith("multimedia/")
                            ? ruta
                            : `multimedia/${ruta}`
                    )
                    .attr("type", "audio/mpeg");

                audio.append(fuente);

                seccion.append(
                    $("<p>").text(descripcion)
                );

                seccion.append(audio);

            });
        }

        $("main").append(seccion);
    }


    generarAltimetria() {

        const seccion = $("<section>");

        const titulo = $("<h3>").text("Altimetría");

        const imagen = $("<img>")
            .attr("src", "xml/altimetria.svg")
            .attr("alt", "Perfil altimétrico de la etapa 12: Vera a Calar Alto")
            .attr("width", 640)
            .attr("height", 347);

        seccion.append(titulo);
        seccion.append(imagen);

        $("main").append(seccion);
    }

    limpiarSelector() {

        if (this.etiqueta) {
            this.etiqueta.remove();
        }

        if (this.selector) {
            this.selector.remove();
        }
    }
}


class CargadorKML {

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
        this.mapa = null;
    }

    leerArchivoKML() {

        fetch(this.ruta_kml)
            .then(respuesta => respuesta.text())
            .then(contenido => {

                const parser = new DOMParser();

                this.xml = parser.parseFromString(
                    contenido,
                    "application/xml"
                );

                if (this.xml.getElementsByTagName("parsererror").length > 0) {
                    throw new Error("El archivo KML no tiene un formato válido.");
                }

                this.procesarArchivoKML();

                this.insertarCapaKML();

            })
            .catch(error => {
                console.error("Error al cargar el archivo KML:", error);
            });
    }

    procesarArchivoKML() {

        const espacioNombres = "http://www.opengis.net/kml/2.2";

        const lineas = this.xml.getElementsByTagNameNS(
            espacioNombres,
            "LineString"
        );

        if (lineas.length === 0) {
            throw new Error("No se encuentra la línea del recorrido.");
        }

        const coordenadas = lineas[0].getElementsByTagNameNS(
            espacioNombres,
            "coordinates"
        )[0].textContent.trim();

        const puntos = coordenadas.split(/\s+/);

        this.puntos_kml = [];

        for (const punto of puntos) {

            const valores = punto.split(",");

            const longitud = parseFloat(valores[0]);
            const latitud = parseFloat(valores[1]);

            this.puntos_kml.push([latitud, longitud]);
        }

        const marcas = this.xml.getElementsByTagNameNS(
            espacioNombres,
            "Placemark"
        );

        for (const marca of marcas) {

            const nombres = marca.getElementsByTagNameNS(
                espacioNombres,
                "name"
            );

            if (nombres.length > 0 &&
                nombres[0].textContent.startsWith("Salida:")) {

                const coordenadasSalida = marca.getElementsByTagNameNS(
                    espacioNombres,
                    "coordinates"
                )[0].textContent.trim();

                const valores = coordenadasSalida.split(",");

                const longitud = parseFloat(valores[0]);
                const latitud = parseFloat(valores[1]);

                this.salida = [latitud, longitud];

                break;
            }
        }
    }

    insertarCapaKML() {

        const titulo = document.createElement("h3");

        titulo.textContent = "Mapa dinámico";

        const contenedor = document.createElement("div");

        contenedor.id = "mapaEtapa";
        contenedor.setAttribute("role", "region");
        contenedor.setAttribute(
            "aria-label",
            "Mapa dinámico del recorrido de la etapa"
        );

        document.querySelector("main").appendChild(titulo);
        document.querySelector("main").appendChild(contenedor);

        this.mapa = L.map("mapaEtapa").setView(this.salida, 8);

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }
        ).addTo(this.mapa);

        L.polyline(this.puntos_kml, {
            color: "red"
        }).addTo(this.mapa);

        L.marker(this.salida)
            .addTo(this.mapa)
            .bindPopup("Salida: Vera");
    }
}


const etapa = new Etapa();


