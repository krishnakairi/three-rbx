export const MathUtils = {
	DEG2RAD: math.pi / 180,
	RAD2DEG: 180 / math.pi,

	clamp(value: number, min: number, max: number): number {
		return math.clamp(value, min, max);
	},

	lerp(x: number, y: number, t: number): number {
		return x + (y - x) * t;
	},

	degToRad(degrees: number): number {
		return degrees * (math.pi / 180);
	},

	radToDeg(radians: number): number {
		return radians * (180 / math.pi);
	},

	randFloat(low: number, high: number): number {
		return low + math.random() * (high - low);
	},

	randInt(low: number, high: number): number {
		return math.random(low, high);
	},
};