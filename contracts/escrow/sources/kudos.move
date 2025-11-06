// Copyright (c) Mysten Labs, Inc.
// SPDX-License-Identifier: Apache-2.0

/// The `kudos` module provides a way to send non-transferable tokens of appreciation
/// (Soulbound Tokens) between users on Sui.
///
/// Kudos are non-transferable NFTs that represent gratitude, recognition, or appreciation.
/// They are permanently bound to the recipient's address and cannot be sold or traded.
///
/// Features:
/// - Non-transferable (SBT pattern - no `store` ability)
/// - Optional expiration after 30 days
/// - Verifiable on-chain reputation and social proof
module escrow::kudos;

use sui::clock::{Self, Clock};
use sui::event;
use std::option;
use std::string;

/// A Kudo is a non-transferable token of appreciation (Soulbound Token).
/// By omitting the `store` ability, this object cannot be transferred using
/// standard Sui transfer functions, making it permanently bound to the recipient.
public struct Kudo has key {
    id: UID,
    /// Address of the person who sent the kudo
    sender: address,
    /// Address of the person receiving the kudo
    receiver: address,
    /// Message from the sender
    message: String,
    /// Timestamp when the kudo was created (in milliseconds)
    created_at: u64,
    /// Optional expiration timestamp (30 days from creation)
    expires_at: option::Option<u64>,
}

/// Error codes
const EExpired: u64 = 0;
const EInvalidReceiver: u64 = 1;

/// Create and send a new Kudo to a recipient.
/// The kudo is immediately transferred to the receiver and cannot be transferred again.
/// 
/// Args:
///   - recipient: Address of the person receiving the kudo
///   - message: Message from the sender
///   - clock: Clock object for timestamp
///   - ctx: Transaction context
public fun send(
    recipient: address,
    message: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
): Kudo {
    let sender = ctx.sender();
    
    // Prevent sending kudos to yourself
    assert!(sender != recipient, EInvalidReceiver);
    
    let now = clock::timestamp_ms(clock);
    let expires_at = option::some(now + (30 * 24 * 60 * 60 * 1000)); // 30 days in milliseconds
    
    let kudo = Kudo {
        id: object::new(ctx),
        sender,
        receiver: recipient,
        message: string::utf8(message),
        created_at: now,
        expires_at,
    };
    
    let expires_value = *option::borrow(&kudo.expires_at);
    
    // Emit event for indexing
    event::emit(KudosCreated {
        kudo_id: object::id(&kudo),
        sender,
        receiver: recipient,
        message,
        created_at: now,
        expires_at: expires_value,
    });
    
    // Transfer to recipient (one-time transfer, cannot be transferred again)
    transfer::public_transfer(kudo, recipient);
}

/// Check if a kudo has expired (optional - can be used for UI filtering)
public fun is_expired(kudo: &Kudo, clock: &Clock): bool {
    let now = clock::timestamp_ms(clock);
    if (option::is_some(&kudo.expires_at)) {
        let expires_at = *option::borrow(&kudo.expires_at);
        now > expires_at
    } else {
        false
    }
}

/// Get the sender of a kudo
public fun sender(kudo: &Kudo): address {
    kudo.sender
}

/// Get the receiver of a kudo
public fun receiver(kudo: &Kudo): address {
    kudo.receiver
}

/// Get the message of a kudo
public fun message(kudo: &Kudo): String {
    kudo.message
}

/// Get the message as bytes
public fun message_bytes(kudo: &Kudo): vector<u8> {
    string::bytes(&kudo.message)
}

/// Get the creation timestamp
public fun created_at(kudo: &Kudo): u64 {
    kudo.created_at
}

// === Events ===

/// Event emitted when a new kudo is created and sent
public struct KudosCreated has copy, drop {
    /// The ID of the created kudo
    kudo_id: ID,
    /// Address of the sender
    sender: address,
    /// Address of the receiver
    receiver: address,
    /// Message from the sender (as bytes)
    message: vector<u8>,
    /// Timestamp when created (milliseconds)
    created_at: u64,
    /// Timestamp when expires (milliseconds)
    expires_at: u64,
}

// === Tests ===
#[test_only]
use sui::test_scenario::{Self as ts, Scenario};

#[test_only]
const ALICE: address = @0xA;
#[test_only]
const BOB: address = @0xB;

#[test]
fun test_send_kudo() {
    let mut ts = ts::begin(@0x0);
    let clock = ts::clock(&mut ts);
    
    // Alice sends a kudo to Bob
    {
        ts.next_tx(ALICE);
        let message = b"Great work on the project!";
        send(BOB, message, &clock, ts.ctx());
    };
    
    ts.next_tx(@0x0);
    
    // Verify Bob received the kudo
    {
        let kudo: Kudo = ts.take_from_address(BOB);
        assert!(sender(&kudo) == ALICE, 0);
        assert!(receiver(&kudo) == BOB, 0);
    };
    
    ts.end();
}

#[test]
#[expected_failure(abort_code = EInvalidReceiver)]
fun test_cannot_send_to_self() {
    let mut ts = ts::begin(@0x0);
    let clock = ts::clock(&mut ts);
    
    // Alice tries to send a kudo to herself (should fail)
    {
        ts.next_tx(ALICE);
        let message = b"Self praise!";
        send(ALICE, message, &clock, ts.ctx());
    };
    
    abort 1337
}

