export type RbxVector3 = Vector3;
export type RbxColor3 = Color3;
export type RbxPointLight = PointLight;
export type RbxSpotLight = SpotLight;
export type RbxHingeConstraint = HingeConstraint;
export type RbxSpringConstraint = SpringConstraint;
export type RbxVectorForce = VectorForce;

export function rbxVec3(x: number, y: number, z: number): RbxVector3 {
	return new Vector3(x, y, z);
}

export function rbxColor3FromRGB(r: number, g: number, b: number): RbxColor3 {
	return Color3.fromRGB(r, g, b);
}

export function rbxColor3New(r: number, g: number, b: number): RbxColor3 {
	return new Color3(r, g, b);
}