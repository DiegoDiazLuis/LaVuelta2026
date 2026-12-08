
class Ciudad {

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.coordenadaLatitud = "";
        this.coordenadaLongitud = "";

        this.apiKey = "780d45f485c3eb3338c36f3454f541fb";
        this.datosXML = null;
        this.seccionMeteorologia = null;
    }

    rellenarAtributos() {
        this.poblacion = 20282;
        this.coordenadaLatitud = "37.2472";
        this.coordenadaLongitud = "-1.8687";
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
                    <li>Gentilicio: ${this.gentilicio}</li>
                    <li>Población: ${this.poblacion} habitantes</li>
                </ul>`;
    }

    escribeCoordenadas() {

        const parrafo = document.createElement("p");

        parrafo.textContent =
            `Coordenadas: Latitud ${this.coordenadaLatitud}, ` +
            `Longitud ${this.coordenadaLongitud}`;

        const seccion = document.querySelector("main section");

        if (seccion) {
            seccion.appendChild(parrafo);
        }
    }

    getMeteorologia() {

        $.ajax({

            url: "https://api.openweathermap.org/data/2.5/weather",

            method: "GET",

            data: {
                lat: this.coordenadaLatitud,
                lon: this.coordenadaLongitud,
                appid: this.apiKey,
                mode: "xml",
                units: "metric",
                lang: "es"
            },

            dataType: "xml",

            success: (respuestaXML) => {
                this.datosXML = respuestaXML;
                this.procesarXML();
            },

            error: (xhr, estado, error) => {

                let mensaje = "No se ha podido obtener la información meteorológica";

                if (xhr.status === 401) {
                    mensaje = "La API Key no es válida o todavía no está activa.";
                } else if (xhr.status === 429) {
                    mensaje = "Se ha superado el límite de consultas de OpenWeatherMap.";
                }

                console.error(
                    "Error OpenWeatherMap:",
                    estado,
                    error,
                    xhr.responseText
                );

                this.mostrarErrorMeteorologia(mensaje);
            }
        });
    }

    procesarXML() {

        const xml = $(this.datosXML);

        const temperatura = xml.find("temperature").attr("value");

        const sensacion = xml.find("feels_like").attr("value");

        const humedad = xml.find("humidity").attr("value");

        const presion = xml.find("pressure").attr("value");

        const velocidad = xml.find("wind > speed").attr("value");

        const unidadVelocidad = xml.find("wind > speed").attr("unit");

        const direccionXML = xml.find("wind > direction");

        const gradosDireccion = direccionXML.attr("value");

        const salidaSol = xml.find("city > sun").attr("rise");

        const puestaSol = xml.find("city > sun").attr("set");

        const zonaHoraria = Number(xml.find("city > timezone").text());

        const tiempo = xml.find("weather").first();

        const icono = tiempo.attr("icon");

        const descripcion = tiempo.attr("value") || "Condiciones actuales";

        if (!temperatura || !icono) {

            this.mostrarErrorMeteorologia(
                "La respuesta XML no contiene todos los datos meteorológicos esperados"
            );

            return;
        }

        const fecha = new Date();

        const dia = String(fecha.getDate()).padStart(2, "0");
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const anio = fecha.getFullYear();

        const horaSalida = this.formatearHora(salidaSol, zonaHoraria);
        const horaPuesta = this.formatearHora(puestaSol, zonaHoraria);

        const direccionViento = `${gradosDireccion}°`;

        const seccion = $("<section>");

        const encabezado = $("<h3>").text(
            `El tiempo meteorológico hoy (${dia}/${mes}/${anio})`
        );

        const imagen = $("<img>")
            .attr(
                "src",
                `https://openweathermap.org/img/wn/${icono}@2x.png`
            )
            .attr("alt", `Icono meteorológico: ${descripcion}`)
            .attr("width", 100)
            .attr("height", 100);

        const lista = $("<ul>");

        lista.append(
            $("<li>").text(`Temperatura actual: ${temperatura} °C`)
        );

        lista.append(
            $("<li>").text(`Sensación térmica: ${sensacion} °C`)
        );

        lista.append(
            $("<li>").text(`Humedad: ${humedad} %`)
        );

        lista.append(
            $("<li>").text(`Presión atmosférica: ${presion} hPa`)
        );

        lista.append(
            $("<li>").text(`Velocidad del viento: ${velocidad} ${unidadVelocidad}`)
        );

        lista.append(
            $("<li>").text(`Dirección del viento: ${direccionViento}`)
        );

        lista.append(
            $("<li>").text(`Hora de salida del sol: ${horaSalida}`)
        );

        lista.append(
            $("<li>").text(`Hora de puesta del sol: ${horaPuesta}`)
        );

        lista.append(
            $("<li>").text(`Condiciones actuales: ${descripcion}`)
        );

        seccion.append(encabezado);
        seccion.append(imagen);
        seccion.append(lista);

        if (this.seccionMeteorologia) {
            this.seccionMeteorologia.remove();
        }

        this.seccionMeteorologia = seccion;

        $("main").append(seccion);
    }

    formatearHora(fechaISO, zonaHoraria) {
        if (!fechaISO) {
            return "No disponible";
        }

        const fecha = new Date(fechaISO + "Z");

        fecha.setTime(fecha.getTime() + zonaHoraria * 1000);

        const horas = String(fecha.getUTCHours()).padStart(2, "0");
        const minutos = String(fecha.getUTCMinutes()).padStart(2, "0");

        return `${horas}:${minutos}`;
    }

    mostrarErrorMeteorologia(mensaje) {

        const seccion = $("<section>");

        const fecha = new Date();

        const dia = String(fecha.getDate()).padStart(2, "0");
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const anio = fecha.getFullYear();

        seccion.append(
            $("<h3>").text(
                `El tiempo meteorológico hoy (${dia}/${mes}/${anio})`
            )
        );

        seccion.append(
            $("<p>").text(mensaje)
        );

        if (this.seccionMeteorologia) {
            this.seccionMeteorologia.remove();
        }

        this.seccionMeteorologia = seccion;

        $("main").append(seccion);
    }
}


const miCiudad = new Ciudad("Vera", "España", "Veratense");

miCiudad.rellenarAtributos();


const nuevaSeccion = document.createElement("section");

nuevaSeccion.innerHTML = `
    <h3>${miCiudad.getCiudad()} - ${miCiudad.getPais()}</h3>
    ${miCiudad.getInformacionSecundaria()}
`;


const encabezadoH2 = document.querySelector("main h2");

if (encabezadoH2) {

    encabezadoH2.insertAdjacentElement(
        "afterend",
        nuevaSeccion
    );

    miCiudad.escribeCoordenadas();

    miCiudad.getMeteorologia();
}
