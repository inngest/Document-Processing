# Notification Bell Visual Guide

A visual reference for the notification bell states and interactions.

---

## Bell Icon States

### 1. No Notifications (Idle State)

```
┌─────────┐
│    🔔   │  ← Gray bell icon
│         │     No indicators
└─────────┘     "All caught up"
```

**Visual:**
- Bell icon: Gray color
- No pulsing dot
- No badge
- Dropdown shows: "No pending reviews - You're all caught up! 🎉"

---

### 2. Has Notifications (Active State)

```
        🔴 ← Pulsing red dot (animates)
┌─────────┐
│    🔔   │  ← Orange bell icon
│       [5] │  ← Red badge with count
└─────────┘
```

**Visual:**
- Bell icon: Orange color (#ea580c / #fb923c)
- Pulsing red dot: Top-right corner (animates continuously)
- Badge: Red with white text showing count
- Badge shows "99+" if count > 99

---

## Dropdown Views

### Empty State

```
╔════════════════════════════════════╗
║ 🔔 Notifications                   ║
╠════════════════════════════════════╣
║                                    ║
║          ✅ (Green circle)         ║
║                                    ║
║    No pending reviews              ║
║    You're all caught up! 🎉       ║
║                                    ║
╚════════════════════════════════════╝
```

---

### With Notifications

```
╔════════════════════════════════════╗
║ 🔔 Notifications [5]               ║
╠════════════════════════════════════╣
║                                    ║
║ ⚠️  invoice.pdf                🔴 ║
║    [3 items] Review needed         ║
║                                    ║
║ ⚠️  contract.pdf              🔴  ║
║    [2 items] Review needed         ║
║                                    ║
╠════════════════════════════════════╣
║      View All Reviews →            ║
╚════════════════════════════════════╝
```

---

## Animation Details

### Pulsing Red Dot

```
Frame 1:  ●     (Full opacity, normal size)
Frame 2:  ◉     (Expanding circle, fading)
Frame 3:  ○ ●   (Outer circle fading, new inner dot)
Frame 4:  ● ◉   (Continuous pulse)
```

**Technical:**
- Uses Tailwind `animate-ping`
- Outer circle expands and fades
- Inner dot remains solid
- Loop duration: ~1.5 seconds

---

## Color Palette

### Light Mode

| Element | Color | Hex |
|---------|-------|-----|
| Bell (no notifications) | Gray | `currentColor` |
| Bell (with notifications) | Orange | `#ea580c` |
| Pulsing dot | Red | `#ef4444` |
| Badge background | Red | `hsl(var(--destructive))` |
| Badge text | White | `#ffffff` |
| Alert icon | Orange | `#ea580c` |

### Dark Mode

| Element | Color | Hex |
|---------|-------|-----|
| Bell (no notifications) | Gray | `currentColor` |
| Bell (with notifications) | Orange | `#fb923c` |
| Pulsing dot | Red | `#ef4444` |
| Badge background | Red | `hsl(var(--destructive))` |
| Badge text | White | `#ffffff` |
| Alert icon | Orange | `#fb923c` |

---

## Size & Spacing

### Bell Icon
- Icon size: 16px × 16px (h-4 w-4)
- Button size: 40px × 40px (size="icon")
- Button variant: "outline"

### Pulsing Dot
- Dot size: 12px × 12px (h-3 w-3)
- Position: Absolute, -4px top, -4px right

### Badge
- Badge size: 24px × 24px (h-6 w-6)
- Font size: 11px
- Border: 2px solid background
- Position: Absolute, -8px top, -8px right
- Z-index: 10 (above dot)

### Dropdown
- Width: 384px (w-96)
- Max height: 500px (scrollable)
- Item padding: 12px vertical, 8px horizontal

---

## Interaction States

### 1. Hover (Bell Button)
```
┌─────────┐
│    🔔   │  ← Background changes to hover color
│       [5] │     Border becomes more visible
└─────────┘
```

### 2. Open (Dropdown Visible)
```
┌─────────┐
│    🔔   │
│       [5] │
└────┬────┘
     │
     ▼
╔════════════╗
║ Dropdown   ║
╚════════════╝
```

### 3. Hover (Notification Item)
```
╔════════════════════════════════════╗
║ ⚠️  invoice.pdf                🔴 ║ ← Background: lighter
║    [3 items] Review needed         ║ ← Hover effect
╚════════════════════════════════════╝
```

---

## Responsive Behavior

### Desktop (> 768px)
- Dropdown width: 384px
- Shows full filename
- All features visible

### Tablet (768px - 1024px)
- Dropdown width: 384px
- Filename may truncate
- All features visible

### Mobile (< 768px)
- Dropdown width: Full screen or 90vw
- Filename truncates with ellipsis
- Touch-friendly sizing

---

## Accessibility

### Keyboard Navigation
```
Tab       → Focus bell button
Enter     → Open/close dropdown
Tab       → Navigate through notification items
Enter     → Open selected notification
Esc       → Close dropdown
```

### Screen Reader
```
Button: "Notifications, 5 items pending"
Item: "invoice.pdf, 3 items need review"
Link: "View all reviews"
```

---

## State Transitions

### Flow Diagram

```
┌─────────────┐
│  No Notif.  │  Gray bell, no indicators
└──────┬──────┘
       │
       │ (New review item created)
       ▼
┌─────────────┐
│  Has Notif. │  Orange bell, pulsing dot, badge
└──────┬──────┘
       │
       │ (User reviews all items)
       ▼
┌─────────────┐
│  No Notif.  │  Gray bell, no indicators
└─────────────┘
```

---

## Real-World Examples

### Scenario 1: New Document Uploaded
```
1. User uploads document
2. AI analyzes (status updates in real-time)
3. Low confidence → Review required
4. Bell: Gray → Orange
5. Badge appears: [1]
6. Dot starts pulsing
```

### Scenario 2: Multiple Pending Reviews
```
1. User has 3 documents pending review
2. Bell shows: [8] (total items across all docs)
3. Dropdown lists all 3 documents
4. User reviews 1 document (3 items)
5. Badge updates: [8] → [5]
6. Dropdown updates: 3 docs → 2 docs
```

### Scenario 3: All Caught Up
```
1. User completes last review
2. Badge disappears
3. Pulsing dot stops
4. Bell: Orange → Gray
5. Dropdown: Shows "All caught up! 🎉"
```

---

## Performance Notes

### Update Frequency
- Polls API every 10 seconds
- Updates count and list dynamically
- No page refresh needed

### Loading States
```
╔════════════════════════════════════╗
║ 🔔 Notifications     Checking...   ║  ← Shows when fetching
╠════════════════════════════════════╣
```

---

## Comparison

### Before Enhancement
```
[🔔]  ← Just a bell, no visual feedback
      ← User must click to check
      ← No indication of pending items
```

### After Enhancement
```
    🔴
[🔔 5]  ← Clear visual indicators
        ← Count visible at a glance
        ← Pulsing dot grabs attention
```

---

## Best Practices

### When to Use
✅ Document requires human review  
✅ AI confidence score < threshold  
✅ Review item created in database  
✅ Document status = "review_required"  

### When NOT to Use
❌ Every document upload (only low confidence)  
❌ Completed documents  
❌ Documents in "processing" state  
❌ System notifications (use toasts instead)  

---

## Testing Checklist

- [ ] No notifications: Bell is gray
- [ ] With notifications: Bell is orange
- [ ] Pulsing dot appears when count > 0
- [ ] Badge shows correct count
- [ ] Badge shows "99+" when count > 99
- [ ] Dropdown opens/closes correctly
- [ ] Notification items are clickable
- [ ] "View All" link works
- [ ] Auto-refresh every 10 seconds
- [ ] Works in light mode
- [ ] Works in dark mode
- [ ] Mobile responsive
- [ ] Keyboard accessible
- [ ] Screen reader friendly

---

**The notification bell is now a clear, attention-grabbing indicator that ensures no review items are missed!** 🔔✨

