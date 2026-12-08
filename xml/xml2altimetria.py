import xml.etree.ElementTree as ET


class Svg(object):

    def __init__(self, ancho, alto):
        self.raiz = ET.Element(
            'svg',
            xmlns="http://www.w3.org/2000/svg",
            version="2.0",
            viewBox=f"0 0 {ancho} {alto}",
            width="640",
            height=str(round(alto * 640 / ancho))   
        )

    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth):
        elemento = ET.SubElement(
            self.raiz,
            'line',
            x1=str(x1),
            y1=str(y1),
            x2=str(x2),
            y2=str(y2),
            stroke=stroke
        )
        elemento.set('stroke-width', str(strokeWidth))

    def addPolyline(self, points, stroke, strokeWidth, fill):
        elemento = ET.SubElement(
            self.raiz,
            'polyline',
            points=points,
            stroke=stroke,
            fill=fill
        )
        elemento.set('stroke-width', str(strokeWidth))

    def addText(self, texto, x, y, fontFamily, fontSize, style):
        elemento = ET.SubElement(
            self.raiz,
            'text',
            x=str(x),
            y=str(y),
            style=style
        )
        elemento.set('font-family', fontFamily)
        elemento.set('font-size', str(fontSize))
        elemento.text = texto

    def escribir(self, nombreArchivoSVG):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(
            nombreArchivoSVG,
            encoding='utf-8',
            xml_declaration=True
        )


class ProcesadorAltimetria(object):

    def __init__(self, archivo_xml, archivo_svg):
        self.archivo_xml = archivo_xml
        self.archivo_svg = archivo_svg
        self.ns = {'v': 'http://www.uniovi.es'}

    def generar(self):
        tree = ET.parse(self.archivo_xml)
        root = tree.getroot()

        puntos_perfil = []

        ciudad_salida = root.find('.//v:ciudad_salida', self.ns).text
        alt_salida = float(
            root.find('.//v:coordenadas_salida/v:altitud_geo', self.ns).text
        )

        puntos_perfil.append(
            (0.0, alt_salida, "Inicio: " + ciudad_salida)
        )

        for hito in root.findall('.//v:hitos/*', self.ns):
            dist = float(hito.find('v:distancia', self.ns).text)
            alt = float(hito.find('v:altitud_geo', self.ns).text)

            nombre = ""
            nombre_elem = hito.find('v:nombre_hito', self.ns)

            if nombre_elem is not None:
                nombre = nombre_elem.text

            if nombre == "Calar Alto":
                nombre = ""

            puntos_perfil.append((dist, alt, nombre))

        ciudad_llegada = root.find('.//v:ciudad_llegada', self.ns).text
        dist_total = float(root.find('v:longitud_geo', self.ns).text)
        alt_llegada = float(
            root.find('.//v:coordenadas_llegada/v:altitud_geo', self.ns).text
        )

        puntos_perfil.append(
            (dist_total, alt_llegada, "Final: " + ciudad_llegada)
        )

        self._crear_svg(puntos_perfil)

    def _crear_svg(self, puntos_perfil):
        ancho_svg = 1200
        alto_svg = 650
        margen = 50

        mi_svg = Svg(ancho_svg, alto_svg)

        max_dist = max(punto[0] for punto in puntos_perfil)
        max_alt = max(punto[1] for punto in puntos_perfil)

        y_suelo = 400
        alto_grafica = y_suelo - margen

        mi_svg.addLine(
            margen,
            margen,
            margen,
            y_suelo,
            "black",
            2
        )

        mi_svg.addLine(
            margen,
            y_suelo,
            ancho_svg - margen,
            y_suelo,
            "black",
            2
        )

        cadena_puntos = ""

        for dist, alt, nombre in puntos_perfil:
            x = margen + (dist / max_dist) * (ancho_svg - 2 * margen)
            y = y_suelo - (alt / max_alt) * alto_grafica

            if cadena_puntos != "":
                cadena_puntos += " "

            cadena_puntos += f"{x},{y}"

        mi_svg.addPolyline(
            cadena_puntos,
            "red",
            3,
            "none"
        )

        for dist, alt, nombre in puntos_perfil:
            if nombre != "":
                x = margen + (dist / max_dist) * (ancho_svg - 2 * margen)

                mi_svg.addText(
                    nombre,
                    x,
                    y_suelo + 10,
                    'Verdana',
                    14,
                    "writing-mode: tb; glyph-orientation-vertical: 0;"
                )

        mi_svg.escribir(self.archivo_svg)

    def main(self):
        self.generar()
        print("Archivo altimetria.svg generado con éxito.")


if __name__ == "__main__":
    generador = ProcesadorAltimetria(
        "etapaEsquema.xml",
        "altimetria.svg"
    )
    generador.main()