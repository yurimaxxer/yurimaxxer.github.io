export default async (request) => {
  const { appid } = request.params

  if (!/^\d+$/.test(appid)) {
    return new Response('Invalid appid', { status: 400 })
  }

  const image = await fetch(
    `https://steamcdn-a.akamaihd.net/steam/apps/${appid}/library_600x900_2x.jpg`
  )

  if (!image.ok) {
    return new Response('Image not found', { status: image.status })
  }

  return new Response(await image.arrayBuffer(), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400'
    }
  })
}