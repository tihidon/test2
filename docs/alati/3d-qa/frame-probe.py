#!/usr/bin/env python3
"""Read-only pixel-change diagnostic; not a geometry or animation approval test."""
import argparse
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image


def load_rgb(path, frame):
    with Image.open(path) as image:
        image.seek(frame)
        return np.asarray(image.convert('RGB'))


def compare(a, b, threshold=0):
    if a.shape != b.shape or a.ndim != 3 or a.shape[2] != 3:
        raise ValueError('Use images of the same dimensions and camera/background.')
    if a.dtype != np.uint8 or b.dtype != np.uint8 or not 0 <= threshold <= 255:
        raise ValueError('Expected uint8 RGB and threshold in [0,255].')
    diff = cv2.absdiff(a, b)
    change = np.max(diff, axis=2) > threshold
    y, x = np.nonzero(change)
    count = int(change.sum())
    return {'width': a.shape[1], 'height': a.shape[0],
            'threshold': threshold, 'changed_pixels': count,
            'changed_fraction': count / change.size,
            'mean_channel_abs_diff': float(diff.mean()),
            'changed_bbox_xyxy_inclusive': [int(x.min()), int(y.min()), int(x.max()), int(y.max())] if count else None}


def self_test():
    a = np.zeros((10, 10, 3), dtype=np.uint8)
    a[3:6, 3:6] = 255
    b = np.zeros_like(a)
    b[3:6, 4:7] = 255
    checks = []
    def check(name, truth):
        checks.append({'case': name, 'passed': bool(truth)})
        if not truth:
            raise AssertionError(name)
    check('identical_is_zero', compare(a, a)['changed_pixels'] == 0)
    check('one_pixel_translation_changes_six_pixels', compare(a, b)['changed_pixels'] == 6)
    check('translation_bbox', compare(a, b)['changed_bbox_xyxy_inclusive'] == [3,3,6,5])
    c = a.copy(); c[0,0,0] = 2
    check('threshold_boundary', compare(a, c, 2)['changed_pixels'] == 0 and compare(a,c,1)['changed_pixels'] == 1)
    try:
        compare(a, b[:9])
    except ValueError:
        check('reject_mismatched_resolution', True)
    else:
        check('reject_mismatched_resolution', False)
    return checks


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('first', type=Path, nargs='?')
    p.add_argument('second', type=Path, nargs='?')
    p.add_argument('--frame-a', type=int, default=0)
    p.add_argument('--frame-b', type=int, default=0)
    p.add_argument('--threshold', type=int, default=0)
    p.add_argument('--self-test', action='store_true')
    args = p.parse_args()
    result = {'opencv': cv2.__version__, 'numpy': np.__version__}
    if args.self_test:
        result['controls'] = self_test()
    if args.first:
        second = args.second or args.first
        a = load_rgb(args.first, args.frame_a); b = load_rgb(second, args.frame_b)
        result.update({'first_sha256': hashlib.sha256(args.first.read_bytes()).hexdigest(),
                       'second_sha256': hashlib.sha256(second.read_bytes()).hexdigest(),
                       'frame_a': args.frame_a, 'frame_b': args.frame_b,
                       'measurement': compare(a, b, args.threshold)})
    if not args.first and not args.self_test:
        p.error('Provide input(s) or --self-test.')
    print(json.dumps(result, indent=2))

if __name__ == '__main__':
    main()
