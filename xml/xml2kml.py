import xml.etree.ElementTree as ET


class Kml(object):

    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')
        self._agregar_estilos()

    def _agregar_estilos(self):
        colores = {
            'rojo': 'ff0000ff',
            'verde': 'ff00ff00',
            'azul': 'ffff0000',
            'amarillo': 'ff00ffff'
        }

        for id_estilo, color in colores.items():
            estilo = ET.SubElement(self.doc, 'Style', id=id_estilo)
            icon_style = ET.SubElement(estilo, 'IconStyle')
            ET.SubElement(icon_style, 'color').text = color

    def addPlacemark(self, nombre, descripcion, lon, lat, alt, modoAltitud, estilo):
        pm = ET.SubElement(self.doc, 'Placemark')

        if nombre:
            ET.SubElement(pm, 'name').text = nombre

        ET.SubElement(pm, 'description').text = descripcion
        ET.SubElement(pm, 'styleUrl').text = f"#{estilo}"

        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud
        ET.SubElement(punto, 'coordinates').text = f"{lon},{lat},{alt}"

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellate').text = tesela
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas

    def procesar_xml(self, archivo_xml):
        ns = {'v': 'http://www.uniovi.es'}

        tree = ET.parse(archivo_xml)
        root = tree.getroot()

        coordenadas_linea = []

        salida = root.find('.//v:coordenadas_salida', ns)
        ciudad_salida = root.find('.//v:ciudad_salida', ns).text

        lon = salida.find('v:longitud_geo', ns).text
        lat = salida.find('v:latitud_geo', ns).text
        alt = salida.find('v:altitud_geo', ns).text

        self.addPlacemark(
            f'Salida: {ciudad_salida}',
            'Punto de salida',
            lon, lat, alt,
            'clampToGround',
            'rojo'
        )

        coordenadas_linea.append(f"{lon},{lat},{alt}")

        hitos = root.find('.//v:hitos', ns)

        if hitos is not None:
            for hito in hitos:
                tag = hito.tag.split('}')[-1]

                lon = hito.find('v:longitud_geo', ns).text
                lat = hito.find('v:latitud_geo', ns).text
                alt = hito.find('v:altitud_geo', ns).text

                if tag == 'puerto':
                    nombre = hito.find('v:nombre_hito', ns).text

                    self.addPlacemark(
                        f'Puerto: {nombre}',
                        'Puerto de montaña',
                        lon, lat, alt,
                        'clampToGround',
                        'verde'
                    )

                    if nombre != 'Calar Alto':
                        coordenadas_linea.append(f"{lon},{lat},{alt}")

                elif tag == 'sprint':
                    nombre = hito.find('v:nombre_hito', ns).text

                    self.addPlacemark(
                        f'Sprint: {nombre}',
                        'Sprint intermedio',
                        lon, lat, alt,
                        'clampToGround',
                        'azul'
                    )

                    coordenadas_linea.append(f"{lon},{lat},{alt}")

                elif tag == 'punto_anonimo':
                    distancia = hito.find('v:distancia', ns).text

                    self.addPlacemark(
                        None,
                        f'Punto de ruta, km {distancia}',
                        lon, lat, alt,
                        'clampToGround',
                        'amarillo'
                    )

                    coordenadas_linea.append(f"{lon},{lat},{alt}")

        llegada = root.find('.//v:coordenadas_llegada', ns)
        ciudad_llegada = root.find('.//v:ciudad_llegada', ns).text

        lon = llegada.find('v:longitud_geo', ns).text
        lat = llegada.find('v:latitud_geo', ns).text
        alt = llegada.find('v:altitud_geo', ns).text

        self.addPlacemark(
            f'Meta: {ciudad_llegada}',
            'Punto de llegada',
            lon, lat, alt,
            'clampToGround',
            'rojo'
        )

        coordenadas_linea.append(f"{lon},{lat},{alt}")

        cadena_coordenadas = "\n".join(coordenadas_linea)

        self.addLineString(
            "Ruta Etapa 12",
            "0",
            "1",
            cadena_coordenadas,
            "clampToGround",
            "ff0000ff",
            "5"
        )

    def escribir(self, nombreArchivoKML):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)

    def main(self):
        archivo_entrada = "etapaEsquema.xml"
        archivo_salida = "etapa.kml"

        self.procesar_xml(archivo_entrada)
        self.escribir(archivo_salida)

        print(f"Creado el archivo: {archivo_salida}")


if __name__ == "__main__":
    Kml().main()