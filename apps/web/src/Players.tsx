import { useEffect, useRef, useState, type FormEvent } from 'react'
import { parsePlayerId } from './playerId.ts'
import { changeFriendship, findPlayerById, loadFriendships, loadMyPlayerId,
  type FriendAction, type Friendship, type PlayerMatch } from './playerDirectory.ts'

const friendGroups = [
  { status: 'incoming', title: 'Incoming requests', actions: [['accept', 'Accept'], ['decline', 'Decline']] },
  { status: 'outgoing', title: 'Sent requests', actions: [['cancel', 'Cancel request']] },
  { status: 'friend', title: 'Friends', actions: [['remove', 'Remove friend']] },
] as const

export function Players({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [id, setId] = useState('')
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [copyMessage, setCopyMessage] = useState('')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [match, setMatch] = useState<PlayerMatch | null>(null)
  const [friends, setFriends] = useState<Friendship[]>([])
  const [refresh, setRefresh] = useState(0)
  const [friendsLoading, setFriendsLoading] = useState(true)
  const [friendsError, setFriendsError] = useState(false)
  const [savingFriend, setSavingFriend] = useState(false)
  const [friendsMessage, setFriendsMessage] = useState('')
  const friendship = friends.find(friend => friend.player_id === match?.player_id)
  const friendsBusy = friendsLoading || savingFriend

  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    let active = true
    void loadMyPlayerId().then(saved => {
      if (active) setId(saved)
    }).catch(() => {
      if (active) setLoadError(true)
    })
    return () => { active = false }
  }, [attempt])

  useEffect(() => {
    let active = true
    void loadFriendships().then(rows => {
      if (active) setFriends(rows)
    }).catch(() => {
      if (active) setFriendsError(true)
    }).finally(() => {
      if (active) setFriendsLoading(false)
    })
    return () => { active = false }
  }, [refresh])

  function refreshFriends() {
    setFriendsError(false)
    setFriendsLoading(true)
    setRefresh(value => value + 1)
  }

  async function updateFriend(player: PlayerMatch, action: FriendAction) {
    if (friendsBusy) return
    setSavingFriend(true)
    setFriendsMessage('')
    try {
      await changeFriendship(player.player_id, action)
      refreshFriends()
    } catch {
      setFriendsMessage('Couldn’t update this friendship. Try again.')
    } finally {
      setSavingFriend(false)
    }
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(id)
      setCopyMessage('Player ID copied.')
    } catch {
      setCopyMessage('Select the Player ID above to copy it manually.')
    }
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (searching) return
    setMatch(null)
    const target = parsePlayerId(query)
    if (!target) {
      setSearchMessage('Enter an 8-digit Player ID or a previously shared long ID.')
      return
    }
    setSearching(true)
    setSearchMessage('Searching…')
    try {
      const result = await findPlayerById(target)
      setMatch(result)
      setSearchMessage(result ? 'Player found.' : 'No player found with that ID.')
    } catch {
      setSearchMessage('Couldn’t search for players. Try again.')
    } finally {
      setSearching(false)
    }
  }

  return <main className="welcome study players">
    <h1 ref={heading} tabIndex={-1}>Find players</h1>
    <section className="stats" aria-labelledby="your-player-id">
      <h2 id="your-player-id">Your Player ID</h2>
      {loadError ? <>
        <p role="status">Couldn’t load your Player ID.</p>
        <button onClick={() => { setLoadError(false); setAttempt(value => value + 1) }}>Try again</button>
      </> : id ? <>
        <p>Share your 8-digit ID so another signed-in learner can find you.</p>
        <div className="actions player-id-actions">
          <input aria-label="Your Player ID" readOnly value={id} />
          <button onClick={() => void copyId()}>Copy ID</button>
        </div>
        <p role="status">{copyMessage}</p>
      </> : <p role="status">Loading your Player ID…</p>}
    </section>
    <section className="stats" aria-labelledby="player-search">
      <h2 id="player-search">Search by Player ID</h2>
      <form className="guest-settings" onSubmit={event => void search(event)}>
        <label>Player ID
          <input value={query} onChange={event => setQuery(event.target.value)} autoComplete="off"
            placeholder="8-digit Player ID"
            spellCheck={false} maxLength={80} readOnly={searching} required />
        </label>
        <button className="primary" disabled={searching}>{searching ? 'Searching…' : 'Find player'}</button>
      </form>
      <p role="status">{searchMessage}</p>
      {match && <article className="player-match" aria-label="Matching player">
        <h3>{match.display_name}{match.player_id === id && ' (you)'}</h3>
        <p>{match.player_id}</p>
        {id && match.player_id !== id && !friendsError && (
          friendship ? <p role="status">{friendship.status === 'friend' ? 'Already friends' :
            friendship.status === 'outgoing' ? 'Request sent' : 'See incoming requests below'}</p> :
            <button disabled={friendsBusy} onClick={() => void updateFriend(match, 'send')}>Send friend request</button>
        )}
      </article>}
    </section>
    <section className="stats" aria-labelledby="friendships-heading">
      <h2 id="friendships-heading">Friends and requests</h2>
      <button disabled={friendsBusy} onClick={refreshFriends}>{friendsError ? 'Try again' : 'Refresh list'}</button>
      <p role="status">{friendsLoading ? 'Loading friends and requests…' :
        friendsError ? 'Couldn’t load friends and requests.' : friendsMessage}</p>
      {!friendsError && (friends.length ? friendGroups.map(group => {
        const players = friends.filter(friend => friend.status === group.status)
        if (!players.length) return null
        return <div key={group.status}>
          <h3>{group.title}</h3>
          {players.map(player => <article className="player-match" key={player.player_id}>
            <h4>{player.display_name}</h4>
            <p>Player ID {player.player_id}</p>
            <div className="actions">
              {group.actions.map(([action, label]) => <button key={action} disabled={friendsBusy}
                aria-label={`${label} · ${player.display_name}`}
                onClick={() => void updateFriend(player, action)}>{label}</button>)}
            </div>
          </article>)}
        </div>
      }) : !friendsLoading && <p>Find a learner by Player ID to send your first friend request.</p>)}
    </section>
    <button onClick={onClose}>Back to learning</button>
  </main>
}
