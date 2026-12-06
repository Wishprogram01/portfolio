interface TopographicBgProps {
  tone: 'dark' | 'light';
}

export function TopographicBg({ tone }: TopographicBgProps) {
  const strokeMain = tone === 'dark' ? 'rgba(148, 163, 184, 0.10)' : 'rgba(24, 24, 27, 0.08)';
  const strokeFine = tone === 'dark' ? 'rgba(148, 163, 184, 0.06)' : 'rgba(24, 24, 27, 0.045)';
  const patternId = tone === 'dark' ? 'organic-topo-dark' : 'organic-topo-light';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Seamless 800x800 organic topographic elevation map */}
          <pattern
            id={patternId}
            width="800"
            height="800"
            patternUnits="userSpaceOnUse"
          >
            {/* Flowing elevation bands wrapping seamlessly from x=0 to x=800 */}
            <g fill="none" stroke={strokeFine} strokeWidth="1.25">
              <path d="M 0 70 C 120 15, 220 140, 390 85 C 550 35, 670 125, 800 70" />
              <path d="M 0 125 C 140 60, 260 195, 420 135 C 585 75, 680 180, 800 125" />
              <path d="M 0 365 C 130 305, 290 425, 455 360 C 615 295, 695 415, 800 365" />
              <path d="M 0 420 C 155 365, 295 490, 470 420 C 630 355, 705 475, 800 420" />
              <path d="M 0 695 C 135 635, 285 755, 445 690 C 610 625, 700 745, 800 695" />
              <path d="M 0 750 C 150 695, 275 810, 440 745 C 600 685, 695 795, 800 750" />
            </g>

            {/* Organic Hill Cluster 1 (Upper Left) */}
            <g fill="none" stroke={strokeMain} strokeWidth="1.35">
              <path d="M 110 155 C 155 110, 255 115, 290 165 C 325 215, 300 285, 235 305 C 170 325, 88 295, 75 235 C 64 190, 80 180, 110 155 Z" />
              <path d="M 132 175 C 168 140, 240 145, 265 182 C 290 218, 268 268, 222 280 C 175 292, 118 268, 108 228 C 100 198, 110 194, 132 175 Z" />
              <path d="M 158 195 C 184 172, 226 175, 242 198 C 258 222, 242 250, 212 258 C 182 265, 148 248, 142 224 C 138 208, 144 206, 158 195 Z" />
              <path d="M 182 210 C 198 198, 218 202, 224 216 C 230 230, 216 240, 200 242 C 184 244, 170 232, 172 220 C 174 214, 176 214, 182 210 Z" />
            </g>

            {/* Organic Hill Cluster 2 (Upper Right) */}
            <g fill="none" stroke={strokeMain} strokeWidth="1.35">
              <path d="M 505 140 C 565 85, 675 95, 715 160 C 755 225, 730 305, 650 330 C 570 355, 475 315, 465 240 C 458 190, 472 170, 505 140 Z" />
              <path d="M 532 165 C 580 122, 658 130, 686 178 C 714 226, 694 285, 636 302 C 578 318, 508 288, 500 234 C 495 198, 506 186, 532 165 Z" />
              <path d="M 562 192 C 596 164, 646 168, 664 200 C 682 232, 666 268, 626 278 C 586 288, 542 266, 538 232 C 534 210, 544 204, 562 192 Z" />
              <path d="M 592 214 C 612 198, 638 202, 646 220 C 654 238, 640 254, 616 258 C 594 262, 574 246, 574 228 C 574 218, 582 220, 592 214 Z" />
            </g>

            {/* Organic Hill Cluster 3 (Lower Center-Left) */}
            <g fill="none" stroke={strokeMain} strokeWidth="1.35">
              <path d="M 165 480 C 235 430, 355 445, 395 510 C 435 575, 405 660, 315 680 C 225 700, 125 655, 115 580 C 106 525, 128 508, 165 480 Z" />
              <path d="M 196 506 C 252 468, 340 480, 368 528 C 396 576, 372 638, 304 652 C 236 666, 162 634, 154 576 C 148 538, 166 526, 196 506 Z" />
              <path d="M 228 532 C 268 506, 326 514, 344 548 C 362 582, 344 620, 296 628 C 248 636, 198 614, 194 574 C 192 550, 206 544, 228 532 Z" />
              <path d="M 258 554 C 282 540, 312 544, 322 564 C 332 584, 316 602, 288 606 C 262 610, 236 594, 236 574 C 236 562, 246 560, 258 554 Z" />
            </g>

            {/* Organic Hill Cluster 4 (Lower Right) */}
            <g fill="none" stroke={strokeMain} strokeWidth="1.35">
              <path d="M 540 485 C 595 445, 695 455, 730 515 C 765 575, 735 645, 660 662 C 585 678, 505 640, 495 575 C 488 530, 508 508, 540 485 Z" />
              <path d="M 568 512 C 610 482, 680 490, 704 532 C 728 574, 706 624, 650 636 C 594 648, 536 618, 530 572 C 526 542, 542 530, 568 512 Z" />
              <path d="M 598 538 C 626 520, 668 525, 682 552 C 696 578, 678 606, 642 612 C 606 618, 572 598, 570 570 C 568 552, 582 548, 598 538 Z" />
            </g>

            {/* Small secondary knolls for natural topographic richness */}
            <g fill="none" stroke={strokeFine} strokeWidth="1.2">
              <ellipse cx="400" cy="275" rx="34" ry="20" transform="rotate(-18 400 275)" />
              <ellipse cx="400" cy="275" rx="16" ry="9" transform="rotate(-18 400 275)" />
              <ellipse cx="455" cy="640" rx="28" ry="17" transform="rotate(24 455 640)" />
              <ellipse cx="95" cy="405" rx="24" ry="14" transform="rotate(-10 95 405)" />
              <ellipse cx="735" cy="390" rx="26" ry="15" transform="rotate(15 735 390)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
