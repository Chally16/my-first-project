partdown 3
assembly "Journal stencils" {
  use tray = part("tray.part")
  use week_left = part("week_left.part")
  use week_right = part("week_right.part")
  use reflect = part("reflect.part")
  use week = part("week.part")
  use bookmark = part("bookmark.part")
  use month = part("month.part")
  use quiet = part("quiet.part")

  // Everything packed in the tray
  frame base = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])
  frame at_week_left = place(origin: [2.1 mm, 2 mm, 2 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_week_right = place(origin: [2.1 mm, 2 mm, 3.2 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_reflect = place(origin: [2.1 mm, 2 mm, 4.4 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_week = place(origin: [2.1 mm, 2 mm, 5.6 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_bookmark = place(origin: [89.7 mm, 2.1 mm, 2 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_month = place(origin: [10 mm, 14 mm, 6.8 mm], z: [0, 0, 1], x: [1, 0, 0])
  frame at_quiet = place(origin: [8 mm, 54 mm, 8 mm], z: [0, 0, 1], x: [1, 0, 0])
  joint put_week_left = fixed(at_week_left, week_left.corner, same_way: true)
  joint put_week_right = fixed(at_week_right, week_right.corner, same_way: true)
  joint put_reflect = fixed(at_reflect, reflect.corner, same_way: true)
  joint put_week = fixed(at_week, week.corner, same_way: true)
  joint put_bookmark = fixed(at_bookmark, bookmark.corner, same_way: true)
  joint put_month = fixed(at_month, month.corner, same_way: true)
  joint put_quiet = fixed(at_quiet, quiet.corner, same_way: true)
}
