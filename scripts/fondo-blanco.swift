// Máscara del objeto principal de una foto, con la misma función de macOS que
// "Copiar sujeto" en Fotos (Vision, viene con el sistema: no se instala nada).
// La usa scripts/fondo-blanco.mjs; no hace falta correrlo a mano.
//
//   mascara <foto> <salida.png>   → PNG en grises: blanco = objeto, negro = fondo.

import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else {
  print("uso: mascara <foto> <salida.png>")
  exit(64)
}
guard let imagen = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else {
  print("no se pudo abrir la foto")
  exit(1)
}
let handler = VNImageRequestHandler(ciImage: imagen)
let pedido = VNGenerateForegroundInstanceMaskRequest()
do {
  try handler.perform([pedido])
  guard let resultado = pedido.results?.first else {
    print("no se encontró ningún objeto")
    exit(2)
  }
  let mascara = try resultado.generateScaledMaskForImage(forInstances: resultado.allInstances, from: handler)
  try CIContext().writePNGRepresentation(
    of: CIImage(cvPixelBuffer: mascara),
    to: URL(fileURLWithPath: args[2]),
    format: .L8,
    colorSpace: CGColorSpaceCreateDeviceGray()
  )
} catch {
  print("error: \(error)")
  exit(3)
}
