'use client'

import { useEffect, useState } from 'react'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { parseEther, formatEther } from 'viem'

const contract = {
  address: '0x3c8e0aCD60F85D7d96FE4638e8D78A4D21fd59D5',
  abi: [
    {
      name: 'tip',
      type: 'function',
      stateMutability: 'payable',
      inputs: [],
      outputs: [],
    },
    {
      name: 'withdrawTip',
      type: 'function',
      stateMutability: 'nonpayable',
      inputs: [],
      outputs: [],
    },
    {
      name: 'getBalance',
      type: 'function',
      stateMutability: 'view',
      inputs: [],
      outputs: [{ type: 'uint256' }],
    },
    {
      name: 'getLatestTips',
      type: 'function',
      stateMutability: 'view',
      inputs: [{ name: 'count', type: 'uint256' }],
      outputs: [
        {
          components: [
            { name: 'tipper', type: 'address' },
            { name: 'amount', type: 'uint256' },
            { name: 'timestamp', type: 'uint256' },
          ],
          type: 'tuple[]',
        },
      ],
    },
    {
      name: 'getTipLevel',
      type: 'function',
      stateMutability: 'view',
      inputs: [{ name: 'user', type: 'address' }],
      outputs: [{ type: 'string' }],
    },
    {
      name: 'owner',
      type: 'function',
      stateMutability: 'view',
      inputs: [],
      outputs: [{ type: 'address' }],
    },
  ] as const,
}

export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [amount, setAmount] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  const { address, isConnected } = useAccount()
  const { connectors, connect } = useConnect()
  const { disconnect } = useDisconnect()

  const { data: balance } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'getBalance',
  })

  const { data: level } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'getTipLevel',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  const { data: tips } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'getLatestTips',
    args: [BigInt(3)],
  })

  const { data: owner } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'owner',
  })

  const isOwner =
    !!address && !!owner && address.toLowerCase() === owner.toLowerCase()

  const { data: hash, writeContract, isPending } = useWriteContract()
  const { isSuccess } = useWaitForTransactionReceipt({ hash })

  const sendTip = () => {
    if (!amount) return

    writeContract({
      address: contract.address as `0x${string}`,
      abi: contract.abi,
      functionName: 'tip',
      value: parseEther(amount),
    })
  }

  const withdraw = () => {
    writeContract({
      address: contract.address as `0x${string}`,
      abi: contract.abi,
      functionName: 'withdrawTip',
    })
  }

  if (!mounted) {
    return <main style={{ padding: 30 }}>로딩 중...</main>
  }

  return (
    <main style={{ padding: 30 }}>
      <h1>💰 TipJarPlus</h1>

      {isConnected ? (
        <>
          <p>주소: {address}</p>
          <button onClick={() => disconnect()}>연결 해제</button>
        </>
      ) : (
        connectors.map((c) => (
          <button key={c.uid} onClick={() => connect({ connector: c })}>
            {c.name} 연결
          </button>
        ))
      )}

      <hr />

      <h3>컨트랙트 정보</h3>
      <p>잔액: {balance ? formatEther(balance) : '0'} ETH</p>
      <p>내 레벨: {level ?? '없음'}</p>

      <hr />

      <h3>팁 보내기</h3>
      <input
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="0.01"
      />
      <button onClick={sendTip} disabled={isPending}>
        Tip
      </button>

      {isSuccess && <p>성공!</p>}

      <hr />

      <h3>최근 팁</h3>
      {(tips as any)?.map((t: any, i: number) => (
        <p key={i}>
          {t.tipper} / {formatEther(t.amount)} ETH
        </p>
      ))}

      <hr />

      {isOwner && (
        <>
          <h3>관리자</h3>
          <button onClick={withdraw}>전체 인출</button>
        </>
      )}
    </main>
  )
}
