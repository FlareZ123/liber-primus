"""Compare the two p26 mayfly panels without using rune text or cipher scores.

The two fixed crops are the left and right margins of original LP2 p26 (43.jpg).
SIFT/RANSAC estimates whether the drawings are copies under a near-rigid
placement transform; a horizontal-reflection control tests the claimed mirror
relationship. The foreground comparison is a post-fit descriptive statistic,
not a cipher search.

Run: python sims/lp2_p26_mayfly_pair_duplication_sft.py
Requires NumPy and opencv-python.
"""
from __future__ import annotations

import hashlib
import json
import math
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "resources" / "liber-primus" / "43.jpg"
SOURCE_SHA256 = "ed88f5fcdca3d1f846538caa8be979aa28cde969eb99c9464d60daa26c1f9af7"
# Equal-sized, text-free original-page panels: x0..550 and x1850..2400.
Y0, Y1 = 950, 2450
LEFT_X0, LEFT_X1 = 0, 550
RIGHT_X0, RIGHT_X1 = 1850, 2400


def match_panels(left: np.ndarray, right: np.ndarray) -> dict:
    sift = cv2.SIFT_create()
    kp_left, desc_left = sift.detectAndCompute(left, None)
    kp_right, desc_right = sift.detectAndCompute(right, None)
    assert desc_left is not None and desc_right is not None
    matcher = cv2.BFMatcher(cv2.NORM_L2)
    pairs = matcher.knnMatch(desc_left, desc_right, k=2)
    good = [m for m, n in pairs if m.distance < 0.75 * n.distance]
    assert len(good) >= 150, len(good)
    src = np.float32([kp_left[m.queryIdx].pt for m in good])
    dst = np.float32([kp_right[m.trainIdx].pt for m in good])
    matrix, inliers = cv2.estimateAffinePartial2D(
        src,
        dst,
        method=cv2.RANSAC,
        ransacReprojThreshold=3.0,
        maxIters=5000,
        confidence=0.999,
    )
    assert matrix is not None and inliers is not None
    inlier_count = int(inliers.sum())
    assert inlier_count >= 100, inlier_count

    warped = cv2.warpAffine(
        left,
        matrix,
        (right.shape[1], right.shape[0]),
        flags=cv2.INTER_LINEAR,
        borderValue=255,
    )
    foreground = ((warped < 250) | (right < 250)).astype(np.uint8)
    foreground = cv2.dilate(foreground, np.ones((15, 15), np.uint8))
    a = warped[foreground > 0].astype(np.float64)
    b = right[foreground > 0].astype(np.float64)
    correlation = float(np.corrcoef(a, b)[0, 1])
    mae = float(np.mean(np.abs(a - b)))
    determinant = float(np.linalg.det(matrix[:, :2]))
    scale = math.sqrt(determinant)
    rotation_deg = math.degrees(math.atan2(matrix[1, 0], matrix[0, 0]))

    # Repeat after reflecting the right panel. A true mirrored counterpart
    # should produce a coherent feature geometry in this comparison instead.
    reflected = np.fliplr(right).copy()
    kp_ref, desc_ref = sift.detectAndCompute(reflected, None)
    assert desc_ref is not None
    ref_pairs = matcher.knnMatch(desc_left, desc_ref, k=2)
    ref_good = [m for m, n in ref_pairs if m.distance < 0.75 * n.distance]
    ref_src = np.float32([kp_left[m.queryIdx].pt for m in ref_good])
    ref_dst = np.float32([kp_ref[m.trainIdx].pt for m in ref_good])
    ref_matrix, ref_inliers = cv2.estimateAffinePartial2D(
        ref_src,
        ref_dst,
        method=cv2.RANSAC,
        ransacReprojThreshold=3.0,
        maxIters=5000,
        confidence=0.999,
    )
    reflected_inliers = int(ref_inliers.sum()) if ref_inliers is not None else 0

    assert correlation > 0.98, correlation
    assert mae < 4.0, mae
    assert determinant > 0.99, determinant
    assert reflected_inliers < 20, reflected_inliers
    return {
        "left_keypoints": len(kp_left),
        "right_keypoints": len(kp_right),
        "ratio_test_matches": len(good),
        "ransac_inliers": inlier_count,
        "inlier_fraction_of_ratio_matches": round(inlier_count / len(good), 6),
        "left_to_right_affine": np.round(matrix, 6).tolist(),
        "linear_determinant": round(determinant, 9),
        "scale": round(scale, 9),
        "rotation_degrees": round(rotation_deg, 6),
        "translation_pixels": [round(float(matrix[0, 2]), 3), round(float(matrix[1, 2]), 3)],
        "foreground_correlation_after_alignment": round(correlation, 9),
        "foreground_mean_absolute_difference_0_to_255": round(mae, 6),
        "horizontal_reflection_control_inliers": reflected_inliers,
        "horizontal_reflection_control_ratio_matches": len(ref_good),
    }


def main() -> None:
    raw = SOURCE.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    assert digest == SOURCE_SHA256, digest
    image = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    assert image is not None and image.shape == (3600, 2400)
    left = image[Y0:Y1, LEFT_X0:LEFT_X1]
    right = image[Y0:Y1, RIGHT_X0:RIGHT_X1]
    assert left.shape == right.shape == (1500, 550)
    cv2.setRNGSeed(0)
    result = match_panels(left, right)
    print(json.dumps({
        "source": "resources/liber-primus/43.jpg",
        "sha256": digest,
        "opencv_version": cv2.__version__,
        "numpy_version": np.__version__,
        "crop_left_xyxy": [LEFT_X0, Y0, LEFT_X1, Y1],
        "crop_right_xyxy": [RIGHT_X0, Y0, RIGHT_X1, Y1],
        "result": result,
        "decision": "The two p26 mayfly panels are same-orientation copies under near-pure translation; they do not supply independent left/right tracks.",
    }, indent=2))
    print("PASS: p26 paired mayfly artwork is duplicated, not a distinct two-track pair")


if __name__ == "__main__":
    main()
