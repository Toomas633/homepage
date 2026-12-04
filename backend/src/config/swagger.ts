import { load } from 'js-yaml'
import fs from 'node:fs'
import path from 'node:path'
import type { OpenAPIV3 } from 'openapi-types'

const moduleDirname = (() => {
	if (typeof __dirname !== 'undefined') {
		return __dirname
	}

	return path.join(process.cwd(), 'src')
})()

const readYamlFileFromKnownLocations = (fileName: string): string => {
	const configDir =
		path.basename(moduleDirname) === 'config'
			? moduleDirname
			: path.join(moduleDirname, 'config')
	const yamlPath = path.join(configDir, fileName)

	if (fs.existsSync(yamlPath)) {
		return fs.readFileSync(yamlPath, 'utf8')
	}

	throw new Error(`Swagger file '${fileName}' not found. Tried: ${yamlPath}`)
}

const swaggerDefinition = load(
	readYamlFileFromKnownLocations('swagger.yaml')
) as Omit<OpenAPIV3.Document, 'paths'>

const swaggerPaths = load(
	readYamlFileFromKnownLocations('swagger-paths.yaml')
) as Pick<OpenAPIV3.Document, 'paths'>

export const swaggerSpec: OpenAPIV3.Document = {
	...swaggerDefinition,
	...swaggerPaths,
}
