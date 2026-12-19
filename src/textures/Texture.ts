import { Vector2 } from "../math/Vector2";

export class Texture {
	public repeat = new Vector2(1, 1);
	public offset = new Vector2(0, 0);
	public imageWidth = 512;
	public imageHeight = 256;

	constructor(public assetId: string) {}

	public toContent(): Content {
		return Content.fromUri(this.assetId);
	}
}

export class CanvasTexture extends Texture {
	private readonly content: Content;

	constructor(public readonly canvas: EditableImage) {
		super("");
		this.imageWidth = canvas.Size.X;
		this.imageHeight = canvas.Size.Y;
		this.content = Content.fromObject(canvas);
	}

	public override toContent(): Content {
		return this.content;
	}
}

export class TextureLoader {
	public load(urlOrAssetId: string): Texture {
		return new Texture(urlOrAssetId);
	}
}