
class Carrusel {

    constructor() {
        this.busqueda = "lavuelta2026";
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
        this.imagen = null;
        this.temporizador = null;
    }

    getFotografias() {

        $.ajax({
            url: "https://www.flickr.com/services/feeds/photos_public.gne",

            data: {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            },

            dataType: "jsonp",
            jsonp: false,
            jsonpCallback: "jsonFlickrFeed",

            success: (datosJSON) => {
                this.procesarJSONFotografias(datosJSON);
                this.mostrarFotografias();
            },

            error: (xhr, estado, error) => {
                console.error("Error al obtener fotografías:", error);
            }
        });
    }

    procesarJSONFotografias(datosJSON) {

        this.fotografias = [];

        datosJSON.items.forEach(fotografia => {

            if (fotografia.media && fotografia.media.m &&
                this.fotografias.length <= this.maximo) {

                const urlPequena = fotografia.media.m;

                const urlGrande = urlPequena.replace(/_m(?=\.[a-zA-Z0-9]+(?:\?|$))/,"_z");

                this.fotografias.push({
                    url: urlGrande,
                    urlPequena: urlPequena,
                    titulo: fotografia.title
                });
            }
        });

        this.maximo = this.fotografias.length - 1;
    }

    mostrarFotografias() {

        if (this.fotografias.length === 0) {
            console.error("No se han encontrado fotografías en Flickr");
            return;
        }

        this.actual = 0;

        const articulo = $("<article>");

        const titulo = $("<h2>").text("Instantáneas de LaVuelta");

        this.imagen = $("<img>")
            .attr("src", this.fotografias[this.actual].url)
            .attr("alt", this.fotografias[this.actual].titulo)
            .on("error", () => {
                this.imagen.attr("src",this.fotografias[this.actual].urlPequena);
            });

        articulo.append(titulo);
        articulo.append(this.imagen);

        articulo.insertAfter("main > h2");

        if (this.fotografias.length > 1) {

            this.temporizador = setInterval(this.cambiarFotografia.bind(this),3000);
        }
    }

    cambiarFotografia() {

        this.actual++;

        if (this.actual > this.maximo) {
            this.actual = 0;
        }

        this.imagen
            .attr("src", this.fotografias[this.actual].url)
            .attr("alt", this.fotografias[this.actual].titulo);

    }
}


const carrusel = new Carrusel();

carrusel.getFotografias();
