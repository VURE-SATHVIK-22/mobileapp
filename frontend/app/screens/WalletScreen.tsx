import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Ionicons } from '@expo/vector-icons';

interface NFT {
  tokenId: string;
  name: string;
  carbonTonnes: number;
  issuanceDate: string;
  status: 'minted' | 'pending' | 'failed';
  metadata: {
    plantationId: string;
    verificationScore: number;
    images: string[];
  };
}

export default function WalletScreen() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { plantations } = useSelector((state: RootState) => state.plantation);
  const [selectedTab, setSelectedTab] = useState<'nfts' | 'transactions'>('nfts');
  
  // Mock NFT data - in real app this would come from blockchain
  const mockNFTs: NFT[] = [
    {
      tokenId: '1',
      name: 'Mangrove Carbon Credit #001',
      carbonTonnes: 5.2,
      issuanceDate: '2024-01-15',
      status: 'minted',
      metadata: {
        plantationId: 'plant-001',
        verificationScore: 95,
        images: ['image1.jpg'],
      },
    },
    {
      tokenId: '2',
      name: 'Seagrass Carbon Credit #002',
      carbonTonnes: 3.8,
      issuanceDate: '2024-01-20',
      status: 'minted',
      metadata: {
        plantationId: 'plant-002',
        verificationScore: 88,
        images: ['image2.jpg'],
      },
    },
  ];

  const mockTransactions = [
    {
      id: '1',
      type: 'mint',
      amount: '5.2',
      status: 'completed',
      date: '2024-01-15',
      hash: '0x123...789',
    },
    {
      id: '2',
      type: 'transfer',
      amount: '2.1',
      status: 'completed',
      date: '2024-01-18',
      hash: '0xabc...def',
    },
    {
      id: '3',
      type: 'mint',
      amount: '3.8',
      status: 'pending',
      date: '2024-01-20',
      hash: '0x456...012',
    },
  ];

  const totalCarbonCredits = mockNFTs.reduce((sum, nft) => sum + nft.carbonTonnes, 0);
  const verifiedPlantations = plantations.filter(p => p.status === 'verified').length;

  const handleConnectWallet = async () => {
    Alert.alert(
      'Connect Wallet',
      'Choose a wallet to connect',
      [
        { text: 'MetaMask', onPress: () => console.log('MetaMask') },
        { text: 'Trust Wallet', onPress: () => console.log('Trust Wallet') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleMintNFT = () => {
    Alert.alert(
      'Mint Carbon NFT',
      'Select verified plantations to mint carbon credit NFTs',
      [
        { text: 'Select Plantations', onPress: () => console.log('Navigate to mint') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const renderNFTCard = (nft: NFT) => (
    <View key={nft.tokenId} style={styles.nftCard}>
      <View style={styles.nftHeader}>
        <Text style={styles.nftName}>{nft.name}</Text>
        <View style={[styles.statusBadge, { 
          backgroundColor: nft.status === 'minted' ? '#2AA87B' : '#FF9800' 
        }]}>
          <Text style={styles.statusText}>
            {nft.status === 'minted' ? 'Minted' : 'Pending'}
          </Text>
        </View>
      </View>
      
      <View style={styles.nftContent}>
        <View style={styles.nftStats}>
          <View style={styles.nftStat}>
            <Text style={styles.nftStatValue}>{nft.carbonTonnes}</Text>
            <Text style={styles.nftStatLabel}>CO₂ Tonnes</Text>
          </View>
          <View style={styles.nftStat}>
            <Text style={styles.nftStatValue}>{nft.metadata.verificationScore}%</Text>
            <Text style={styles.nftStatLabel}>Verified</Text>
          </View>
        </View>
        
        <Text style={styles.nftDate}>
          Issued: {new Date(nft.issuanceDate).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );

  const renderTransactionItem = (tx: any) => (
    <View key={tx.id} style={styles.transactionItem}>
      <View style={styles.transactionIcon}>
        <Ionicons 
          name={tx.type === 'mint' ? 'add-circle' : 'arrow-forward'} 
          size={24} 
          color="#2AA87B" 
        />
      </View>
      <View style={styles.transactionContent}>
        <Text style={styles.transactionType}>
          {tx.type === 'mint' ? 'Mint NFT' : 'Transfer'}
        </Text>
        <Text style={styles.transactionHash}>{tx.hash}</Text>
      </View>
      <View style={styles.transactionAmount}>
        <Text style={styles.transactionValue}>{tx.amount} CO₂</Text>
        <Text style={[
          styles.transactionStatus,
          { color: tx.status === 'completed' ? '#2AA87B' : '#FF9800' }
        ]}>
          {tx.status}
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* Wallet Header */}
      <View style={styles.header}>
        <View style={styles.walletInfo}>
          {user?.walletAddress ? (
            <View>
              <Text style={styles.walletLabel}>Connected Wallet</Text>
              <Text style={styles.walletAddress}>
                {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
              </Text>
            </View>
          ) : (
            <View>
              <Text style={styles.walletLabel}>Wallet</Text>
              <Text style={styles.walletDisconnected}>Not Connected</Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.connectButton}
          onPress={handleConnectWallet}
        >
          <Ionicons name="wallet-outline" size={20} color="#FFFFFF" />
          <Text style={styles.connectButtonText}>
            {user?.walletAddress ? 'Switch' : 'Connect'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Portfolio Stats */}
      <View style={styles.portfolioSection}>
        <Text style={styles.sectionTitle}>Portfolio</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalCarbonCredits.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Total CO₂ Credits</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{mockNFTs.length}</Text>
            <Text style={styles.statLabel}>Minted NFTs</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{verifiedPlantations}</Text>
            <Text style={styles.statLabel}>Ready to Mint</Text>
          </View>
        </View>
      </View>

      {/* Action Button */}
      {verifiedPlantations > 0 && (
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.mintButton} onPress={handleMintNFT}>
            <Ionicons name="add-circle" size={24} color="#FFFFFF" />
            <Text style={styles.mintButtonText}>Mint Carbon NFTs</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'nfts' && styles.activeTab]}
          onPress={() => setSelectedTab('nfts')}
        >
          <Text style={[styles.tabText, selectedTab === 'nfts' && styles.activeTabText]}>
            NFTs
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'transactions' && styles.activeTab]}
          onPress={() => setSelectedTab('transactions')}
        >
          <Text style={[styles.tabText, selectedTab === 'transactions' && styles.activeTabText]}>
            Transactions
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {selectedTab === 'nfts' ? (
          <View>
            {mockNFTs.length > 0 ? (
              mockNFTs.map(renderNFTCard)
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="wallet-outline" size={64} color="#78909C" />
                <Text style={styles.emptyTitle}>No NFTs Yet</Text>
                <Text style={styles.emptySubtitle}>
                  Verify your plantations to mint carbon credit NFTs
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            {mockTransactions.length > 0 ? (
              mockTransactions.map(renderTransactionItem)
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={64} color="#78909C" />
                <Text style={styles.emptyTitle}>No Transactions</Text>
                <Text style={styles.emptySubtitle}>
                  Your blockchain transactions will appear here
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  walletInfo: {
    flex: 1,
  },
  walletLabel: {
    fontSize: 14,
    color: '#B0BEC5',
    marginBottom: 4,
  },
  walletAddress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  walletDisconnected: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2AA87B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  connectButtonText: {
    marginLeft: 8,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  portfolioSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#B0BEC5',
    textAlign: 'center',
  },
  actionSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  mintButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2AA87B',
    paddingVertical: 16,
    borderRadius: 12,
  },
  mintButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2AA87B',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#78909C',
  },
  activeTabText: {
    color: '#2AA87B',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  nftCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  nftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  nftName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  nftContent: {
    marginBottom: 8,
  },
  nftStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  nftStat: {
    alignItems: 'center',
  },
  nftStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  nftStatLabel: {
    fontSize: 12,
    color: '#B0BEC5',
  },
  nftDate: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  transactionIcon: {
    marginRight: 12,
  },
  transactionContent: {
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  transactionHash: {
    fontSize: 14,
    color: '#B0BEC5',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  transactionStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#B0BEC5',
    textAlign: 'center',
    lineHeight: 24,
  },
});