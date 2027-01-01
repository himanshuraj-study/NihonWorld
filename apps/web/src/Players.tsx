import { useEffect, useRef, useState, type FormEvent } from 'react'
import { parsePlayerId } from './playerId.ts'
import { HiraganaDuel } from './HiraganaDuel.tsx'
import { DuelHistory } from './DuelHistory.tsx'
import { FriendsLeaderboard } from './FriendsLeaderboard.tsx'
import { Avatar } from './AvatarPreview.tsx'
import type { Look } from './avatar.ts'
import { inviteToDuel, loadDuelInvites, respondToDuel, type DuelInvite, type DuelResponse } from './duelInvitations.ts'
import { changeFriendship, findPlayerById, loadFriendships, loadMyPlayerId,
  type FriendAction, type Friendship, type PlayerMatch } from './playerDirectory.ts'
import './players.css'

const sakuraRival: Look = { style: 'Crop', color: 'Sakura' }
const skyRival: Look = { style: 'Bun', color: 'Sky' }

const friendGroups = [
  { status: 'incoming', title: 'Incoming requests', actions: [['accept', 'Accept'], ['decline', 'Decline']] },
  { status: 'outgoing', title: 'Sent requests', actions: [['cancel', 'Cancel request']] },
  { status: 'friend', title: 'Friends', actions: [['remove', 'Remove friend']] },
] as const

export function Players({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const friendsHeading = useRef<HTMLHeadingElement>(null)
  const [panel, setPanel] = useState('find')
  const invitesHeading = useRef<HTMLHeadingElement>(null)
  const standings = useRef<HTMLDivElement>(null)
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
  const [duelInvites, setDuelInvites] = useState<DuelInvite[]>([])
  const [duelLoading, setDuelLoading] = useState(true)
  const [duelError, setDuelError] = useState(false)
  const [duelSaving, setDuelSaving] = useState(false)
  const [duelMessage, setDuelMessage] = useState('')
  const [duelTime, setDuelTime] = useState(Date.now)
  const [activeDuel, setActiveDuel] = useState<{ id: string; opponent: string }>()
  const friendship = friends.find(friend => friend.player_id === match?.player_id)
  const friendsBusy = friendsLoading || savingFriend
  const incomingDuelCount = duelInvites.filter(invite => invite.direction === 'incoming' &&
    !invite.accepted && Date.parse(invite.expires_at) > duelTime).length

  useEffect(() => { if (!activeDuel) heading.current?.focus() }, [activeDuel])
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

  useEffect(() => {
    let active = true
    void loadDuelInvites().then(rows => {
      if (active) setDuelInvites(rows)
    }).catch(() => {
      if (active) setDuelError(true)
    }).finally(() => {
      if (active) setDuelLoading(false)
    })
    return () => { active = false }
  }, [refresh])

  useEffect(() => {
    const nextExpiry = Math.min(...duelInvites.filter(invite => !invite.accepted)
      .map(invite => Date.parse(invite.expires_at)).filter(expiry => expiry > duelTime))
    if (!Number.isFinite(nextExpiry)) return
    const timer = window.setTimeout(() => setDuelTime(Date.now()), Math.max(0, nextExpiry - Date.now()))
    return () => window.clearTimeout(timer)
  }, [duelInvites, duelTime])

  function refreshFriends() {
    setFriendsError(false)
    setFriendsLoading(true)
    setDuelError(false)
    setDuelLoading(true)
    setRefresh(value => value + 1)
  }

  async function updateDuel(player: PlayerMatch, response?: { id: string; action: DuelResponse }) {
    if (duelSaving || duelLoading) return
    setDuelSaving(true)
    setDuelMessage('')
    try {
      if (response) {
        const changed = await respondToDuel(response.id, response.action)
        if (!changed) setDuelMessage('This invitation is no longer pending.')
        if (changed && response.action === 'accept') setActiveDuel({ id: response.id, opponent: player.display_name })
      } else {
        await inviteToDuel(player.player_id)
        setDuelMessage(`Invitation sent to ${player.display_name}.`)
      }
      refreshFriends()
    } catch {
      setDuelMessage('Couldn’t update the duel invitation. Refresh the list and try again.')
    } finally {
      setPanel('invites')
      setDuelSaving(false)
    }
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
      setPanel('friends')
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

  if (activeDuel) return <HiraganaDuel key={activeDuel.id} {...activeDuel} onClose={() => {
    setActiveDuel(undefined)
    setPanel('friends')
    refreshFriends()
  }} />

  return <main className="players arena" data-panel={panel}>
    <button className="arena-back" onClick={onClose}>← Back to learning</button>
    <header className="arena-hero">
      <div className="arena-intro">
        <p className="arena-kicker"><span className="arena-flag" role="img" aria-label="Flag of Japan" /> Hiragana arena</p>
        <h1 ref={heading} tabIndex={-1}>Find players</h1>
        <p>Find a friend and go head-to-head in a 1v1 Hiragana duel.</p>
        <ul className="arena-rules" aria-label="Duel rules">
          <li><strong>10</strong> questions</li>
          <li><strong>10s</strong> per question</li>
          <li><strong>1v1</strong> with friends</li>
        </ul>
      </div>
      <div className="arena-showdown" aria-hidden="true">
        <div className="arena-rival arena-rival-sakura"><span lang="ja">あ</span><Avatar look={sakuraRival} /></div>
        <span className="arena-versus">VS</span>
        <div className="arena-rival arena-rival-sky"><span lang="ja">か</span><Avatar look={skyRival} /></div>
      </div>
    </header>
    <nav className="arena-shortcuts" aria-label="Arena shortcuts">
      <button className="primary" onClick={() => searchInput.current?.focus()}>Find a player ↓</button>
      <button onClick={() => friendsHeading.current?.focus()}>Friends</button>
      <button onClick={() => invitesHeading.current?.focus()}>Duel invitations
        {!duelLoading && !duelError && incomingDuelCount > 0 && <span className="arena-count"> {incomingDuelCount} new</span>}
      </button>
      <button onClick={() => standings.current?.focus()}>Leaderboard</button>
    </nav>
    <nav className="arena-phone" aria-label="Player menu">
      {Object.entries({
        find: 'Find & ID',
        friends: 'Friends',
        invites: 'Invites',
        results: 'Results',
      }).map(([key, label]) => <button key={key} aria-pressed={panel === key}
        onClick={() => setPanel(key)}>{label}
        {key === 'invites' && incomingDuelCount > 0 && !duelError && <span className="arena-count"> {incomingDuelCount}</span>}
        {key === 'friends' && friends.some(f => f.status === 'incoming') && <span className="arena-count"> New</span>}
      </button>)}
    </nav>
    <div className="arena-grid">
      <section className="stats arena-panel" aria-labelledby="player-search">
        <h2 id="player-search">Search by Player ID</h2>
        <form className="arena-search" onSubmit={event => void search(event)}>
          <label>Player ID
            <input ref={searchInput} value={query} onChange={event => setQuery(event.target.value)} autoComplete="off"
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
              friendship.status === 'outgoing' ? 'Request sent' : 'Open Friends to see incoming requests'}</p> :
              <button disabled={friendsBusy} onClick={() => void updateFriend(match, 'send')}>Send friend request</button>
          )}
        </article>}
      </section>
      <section className="stats arena-panel arena-pass" aria-labelledby="your-player-id">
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
      <section className="stats arena-panel" aria-labelledby="friendships-heading">
        <h2 id="friendships-heading" ref={friendsHeading} tabIndex={-1}>Friends and requests</h2>
        <button disabled={friendsBusy || duelSaving || duelLoading} onClick={refreshFriends}>
          {friendsError || duelError ? 'Try again' : 'Refresh friends and invitations'}
        </button>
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
                {group.status === 'friend' && <button
                  disabled={duelError || duelLoading || duelSaving || duelInvites.some(invite =>
                    invite.player_id === player.player_id && !invite.accepted && Date.parse(invite.expires_at) > duelTime)}
                  aria-label={`Invite ${player.display_name} to a Hiragana duel`}
                  onClick={() => void updateDuel(player)}>Invite to Hiragana duel</button>}
                {group.actions.map(([action, label]) => <button key={action} disabled={friendsBusy}
                  aria-label={`${label} · ${player.display_name}`}
                  onClick={() => void updateFriend(player, action)}>{label}</button>)}
              </div>
            </article>)}
          </div>
        }) : !friendsLoading && <p className="arena-empty">Find a learner by Player ID to send your first friend request.</p>)}
      </section>
      <section className="stats arena-panel" aria-labelledby="duel-invites-heading">
        <h2 id="duel-invites-heading" ref={invitesHeading} tabIndex={-1}>Hiragana duel invitations</h2>
        <button className="arena-phone" disabled={friendsBusy || duelSaving || duelLoading}
          onClick={refreshFriends}>Refresh invitations</button>
        <p>Invitations expire after 15 minutes. Both players need to join to start the duel.</p>
        <p role="status">{duelLoading ? 'Loading duel invitations…' :
          duelError ? 'Couldn’t load duel invitations.' : duelMessage}</p>
        {!duelError && duelInvites.map(invite => {
          const incoming = invite.direction === 'incoming'
          const expired = Date.parse(invite.expires_at) <= duelTime
          return <article className="player-match" key={invite.id}>
            <h3>{incoming ? 'From' : 'To'} {invite.display_name}</h3>
            <p>{invite.accepted ? 'Accepted' : expired ? 'Expired' :
              incoming ? 'Awaiting your response' : 'Invitation sent'}</p>
            {invite.accepted && <button className="primary" onClick={() => setActiveDuel({ id: invite.id, opponent: invite.display_name })}>
              Open Hiragana duel
            </button>}
            {!invite.accepted && !expired && <div className="actions">
              {incoming && <button className="primary" disabled={duelLoading || duelSaving}
                onClick={() => void updateDuel(invite, { id: invite.id, action: 'accept' })}>Accept duel invitation</button>}
              <button disabled={duelLoading || duelSaving}
                onClick={() => void updateDuel(invite, { id: invite.id, action: incoming ? 'decline' : 'cancel' })}>
                {incoming ? 'Decline duel invitation' : 'Cancel duel invitation'}
              </button>
            </div>}
          </article>
        })}
        {!duelLoading && !duelError && !duelInvites.length && <p className="arena-empty">No invitations yet. Challenge a friend to start a duel.</p>}
      </section>
    </div>
    <div className="arena-results">
    <div ref={standings} tabIndex={-1}>
      <FriendsLeaderboard key={refresh} />
    </div>
    <DuelHistory key={refresh} />
    </div>
  </main>
}
