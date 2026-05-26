# UNO (Standard Version) - Complete Rules

## 1. Objective

The objective of UNO is to be the **first player to get rid of all cards** in
their hand.

---

# 2. Standard UNO Deck Composition

A standard UNO deck contains **108 cards**.

## Colored Cards (Red, Yellow, Green, Blue)

Each color contains:

| Card Type     | Quantity Per Color |
| ------------- | ------------------ |
| Number 0      | 1                  |
| Numbers 1–9   | 2 each             |
| Skip          | 2                  |
| Reverse       | 2                  |
| Draw Two (+2) | 2                  |

Total colored cards:

- 25 cards per color
- 100 colored cards total

---

## Wild Cards

| Card Type           | Quantity |
| ------------------- | -------- |
| Wild                | 4        |
| Wild Draw Four (+4) | 4        |

Total wild cards:

- 8 cards

---

# 3. Game Setup

1. 2-6 players game.
2. Shuffle the deck thoroughly.
3. Each player is dealt **7 cards**.
4. Place the remaining cards face down as the **Draw Pile**.
5. Flip the top card of the Draw Pile to start the **Discard Pile**.

---

# 4. Starting Card Rules

If the first flipped card is:

| Card                | Action                                            |
| ------------------- | ------------------------------------------------- |
| Number Card         | Game starts normally                              |
| Skip                | First player loses their turn                     |
| Reverse             | Direction changes                                 |
| Draw Two (+2)       | First player draws 2 cards and loses turn         |
| Wild                | First player chooses the starting color           |
| Wild Draw Four (+4) | Return card to deck, reshuffle, draw another card |

---

# 5. Turn Order

- Play proceeds clockwise by default.
- On a player's turn, they must:
  1. Play a valid card, OR
  2. Draw one card from the Draw Pile.

---

# 6. Valid Card Plays

A player may play a card if it matches:

- The **color**, OR
- The **number/symbol**, OR
- A **Wild card**

### Examples

If the top discard card is:

- `Red 5`

Valid plays:

- Any Red card
- Any 5 card
- Wild
- Wild Draw Four (only under legal conditions)

---

# 7. Drawing Cards

If a player cannot play:

1. They must draw one card.
2. If the drawn card is playable, they may immediately play it.
3. Otherwise, the turn ends.

---

# 8. Action Cards

## Skip Card

- The next player loses their turn.

---

## Reverse Card

- Reverses the direction of play.
- In a 2-player game:
  - Reverse acts like Skip.

---

## Draw Two (+2)

- The next player:
  - Draws 2 cards
  - Loses their turn

### Important Rule

- Draw Twos can be stacked.
- Cannot be played on top of Wild Draw Four.

---

# 9. Wild Cards

## Wild Card

- Player chooses the next active color.
- Can be played at any time.

---

## Wild Draw Four (+4)

### Effect

- Player chooses the next color.
- Next player draws 4 cards and loses their turn.

### Restriction

- Can be played over any card on your turn.
- Wild Draw Four can be stacked.
- No other card can be stacked on top of Wild Draw Four.

---

# 11. Saying "UNO"

When a player has exactly **one card remaining**, they must say:

> "UNO"

### Penalty

If another player catches them before the next player begins their turn:

- The player must draw 2 cards.

---

# 12. Winning a Round

A round ends immediately when:

- A player plays their last card.

---

# 13. Scoring Rules

After a round ends:

- Winner receives points based on all opponents' remaining cards.

---

## Card Point Values

| Card Type           | Points     |
| ------------------- | ---------- |
| Number Cards        | Face value |
| Skip                | 20         |
| Reverse             | 20         |
| Draw Two (+2)       | 20         |
| Wild                | 50         |
| Wild Draw Four (+4) | 50         |

---

# 14. Winning the Game

When a round ends, immediately stop the game and calculate points for each
player. The player with 0 points win. The players will be ranked based on the
points in ascending order.

---

# 15. Reshuffling the Deck

If the Draw Pile becomes empty:

1. Shuffle the Discard Pile (except the top card).
2. Create a new Draw Pile.

---

# 16. Two-Player Special Rules

In a 2-player game:

| Card           | Effect                     |
| -------------- | -------------------------- |
| Reverse        | Acts as Skip               |
| Skip           | Opponent loses turn        |
| Draw Two       | Opponent draws 2 and skips |
| Wild Draw Four | Opponent draws 4 and skips |

---

# 17. Standard UNO Restrictions

These are NOT part of official standard UNO rules:

- No instant jump-ins
- No swapping hands
- No custom house rules
- No drawing until playable

---

# 18. Recommended Backend Rule Validations

For a full-stack UNO implementation, validate:

## Turn Validation

- Correct player's turn
- Direction handling
- Skip handling

## Card Validation

- Color match
- Number/symbol match
- Wild legality
- Wild Draw Four legality

## Draw Rules

- Correct draw count
- Turn ending after draw penalties

## UNO Validation

- Detect single-card state
- Apply UNO penalty

## Win Detection

- Empty hand detection
- Score calculation

## Deck Management

- Reshuffling discard pile
- Prevent duplicate cards

---

# 19. Suggested Game State Structure

```json
{
  "players": [],
  "drawPile": [],
  "discardPile": [],
  "currentPlayer": 0,
  "direction": 1,
  "currentColor": "red",
  "pendingDraw": 0,
  "winner": null,
  "scores": {}
}
```

---

# 20. Suggested Card Model

```json
{
  "id": "red_5_1",
  "color": "red",
  "type": "number",
  "value": 5
}
```

---

# 21. Suggested Action Card Types

```json
[
  "skip",
  "reverse",
  "draw_two",
  "wild",
  "wild_draw_four"
]
```
