# Cartografia da Terra — Natural Earth

Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.

Dados em domínio público: https://www.naturalearthdata.com/about/terms-of-use/
Cartografia na escala 1:50 milhões, não medição cadastral nem evolução territorial histórica. Fronteiras de facto seguem a convenção da fonte, sem expressar reconhecimento político. Cobertura e relevo são do raster Natural Earth I; águas azuis estilizadas; pontos noturnos representam localidades do catálogo, não medições de luminosidade.

Fontes:
- Natural Earth I with Shaded Relief 3.2.0: https://www.naturalearthdata.com/downloads/50m-natural-earth-1/50m-natural-earth-i-with-shaded-relief/
- Land 4.0.0: https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/
- Lakes + Reservoirs 5.0.0: https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-lakes-reservoirs/
- Admin 0 — Boundary Lines (land) 5.1.0: https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-boundary-lines-2/
- Populated Places (simple) 5.1.2: https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/

Arquivos de origem usados:
- https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR.zip → raster.zip
- https://naturalearth.s3.amazonaws.com/50m_physical/ne_50m_land.zip → land.zip
- https://naturalearth.s3.amazonaws.com/50m_physical/ne_50m_lakes.zip → lakes.zip
- https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_boundary_lines_land.zip → borders.zip
- https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_populated_places_simple.zip → places.zip

Para regenerar: baixar os arquivos em uma pasta fora do projeto e rodar `python tools/build-globe.py CAMINHO` com Pillow. Raster de 10800 × 5400, EPSG:4326, de -180°/-90° a +180°/+90°; os vetores são rasterizados com antialiasing. JPEGs 4096 × 2048 e 2048 × 1024, máscaras PNG com metade da largura (R = água; G = localidades; B = reservado). Carrega somente a variante adequada ao aparelho. Nenhuma solicitação de dados cartográficos a serviços externos durante a partida.

SHA-256 dos arquivos de origem:

```
ae930744c0cf3d10e73c292726b74c81a40490a75829f8299dec9069e5d0e934  raster.zip
0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162  land.zip
f28d42c286d96b57a17aac2cbeb432f8c65532c20063495711fbc64e24666df3  lakes.zip
02f369ae10578c4ce33fc4a08f8cdd69ea11eb39b44d7923e88eb7199aaff8ea  borders.zip
a6ebb4be4672de4cd2b94b04cdc9a1bd5a5cb684d28c0e75f535152e5f07a296  places.zip
```
