
class Ciclista {

    constructor(dorsal, nacionalidad, nacionalidadCodigo,nombre, apellidos, fechaNacimiento) {

        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return `${this.nombre} – ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}


class Equipo {

    constructor(nombre, codigoUCI, pais) {
        this.alineacion = [];
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
        this.seccionEquipo = null;
    }

    rellenarAtributos() {
        this.director = "Jesús Ezquerra";
        this.categoria = "UCI ProTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/BBH/burgos-burpellet-bh";
    }

    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
                    <li>Director: ${this.director}</li>
                    <li>Categoría: ${this.categoria}</li>
                </ul>`;
    }

    getPaginaWeb() {
        const parrafo = document.createElement("p");

        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.textContent = "Ficha oficial del equipo en La Vuelta";
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";

        parrafo.appendChild(enlace);

        if (this.seccionEquipo) {
            this.seccionEquipo.appendChild(parrafo);
        }
    }

    async leerEquipo() {

        try {
            const respuesta = await fetch("js/lavuelta.json");

            if (!respuesta.ok) {
                throw new Error("Error al leer lavuelta.json");
            }

            const datosJSON = await respuesta.json();

            const equipoDatos = datosJSON.equipos.find(
                equipo => equipo.codigo_uci === this.codigoUCI
            );

            if (!equipoDatos) {
                throw new Error("No se ha encontrado el equipo");
            }

            this.alinearCiclistas(equipoDatos.corredores);

        } catch (error) {
            console.error("Error al leer el equipo:", error);
        }
    }

    alinearCiclistas(datosCiclistas) {

        this.alineacion = [];

        datosCiclistas.forEach(datos => {

            const ciclista = new Ciclista(
                datos.dorsal,
                datos.nacionalidad,
                datos.nacionalidad_codigo,
                datos.nombre,
                datos.apellidos,
                datos.fecha_nacimiento
            );

            this.alineacion.push(ciclista);

        });

        this.mostrarAlineacion();
    }

    mostrarAlineacion() {

        const seccion = document.querySelector("#alineacion");

        if (!seccion) {
            return;
        }

        seccion.replaceChildren();

        const titulo = document.createElement("h3");
        titulo.textContent = "Alineación de corredores";

        seccion.appendChild(titulo);

        this.alineacion.sort(
            (a, b) => a.getDorsal() - b.getDorsal()
        );

        this.alineacion.forEach(ciclista => {

            const article = document.createElement("article");

            const nombre = document.createElement("h4");
            nombre.textContent = ciclista.getNombreCompleto();

            const imagen = document.createElement("img");
            imagen.src = "multimedia/icono-ciclista.png";
            imagen.alt = "Icono genérico de ciclista";
            imagen.width = 128;
            imagen.height = 128;

            const dorsal = document.createElement("p");
            dorsal.textContent = `Dorsal: ${ciclista.getDorsal()}`;

            const informacion = document.createElement("p");
            informacion.textContent = ciclista.getInformacionAdicional();

            article.appendChild(nombre);
            article.appendChild(imagen);
            article.appendChild(dorsal);
            article.appendChild(informacion);

            seccion.appendChild(article);

        });
    }
}


const miEquipo = new Equipo(
    "Burgos Burpellet BH",
    "BBH",
    "España"
);

miEquipo.rellenarAtributos();

const nuevaSeccionEquipo = document.createElement("section");

nuevaSeccionEquipo.innerHTML = `
    <h3>${miEquipo.datosBasicos()} - ${miEquipo.getPais()}</h3>
    ${miEquipo.getInformacionSecundaria()}
`;

const encabezadoH2Equipo = document.querySelector("main h2");

if (encabezadoH2Equipo) {

    encabezadoH2Equipo.insertAdjacentElement(
        "afterend",
        nuevaSeccionEquipo
    );

    miEquipo.seccionEquipo = nuevaSeccionEquipo;

    miEquipo.getPaginaWeb();

    miEquipo.leerEquipo();
}
