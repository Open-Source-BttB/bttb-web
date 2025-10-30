import { NextResponse } from 'next/server'

export async function GET() {
  const html = `
		<!DOCTYPE html>
		<html lang="en">
			<head>
				<meta charset="UTF-8">
				<title>Health Check</title>
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
			</head>
			<body>
				<main style="display: flex; align-items: center; justify-content: center; font-family: sans-serif;">
					<h1>💓 Health Check OK</h1>
				</main>
			</body>
		</html>
	`
  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html' },
  })
}
