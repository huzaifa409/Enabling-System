// DocumentUploadScreen.tsx
// UI yahan hai — saari logic useDocumentUpload hook ke andar hai (separation of concerns).
// Header aur tile ka style aapke DashboardScreen jaisa hi rakha hai.

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import GenericFlatList from '../components/FlatList';
import { useDocumentUpload, SavedDocument } from '../components/useDocumentUpload';

const HEADER_COLOR = '#0c0c45'; // Dashboard wala hi color, consistency ke liye

// ─── Ek tile jo saved document list mai dikhegi ──────────────────────────────

const DocumentTile = ({
  item,
  onOpen,
}: {
  item: SavedDocument;
  onOpen: (item: SavedDocument) => void;
}) => {
  return (
    <View style={styles.tile}>
      {/* Left side icon (document icon) */}
      <View style={[styles.tileIcon, { backgroundColor: '#6C63FF1A' }]}>
        <Icon name="description" size={22} color="#6C63FF" />
      </View>

      {/* File name beech mai */}
      <View style={styles.tileText}>
        <Text style={styles.tileTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.tileDesc} numberOfLines={1}>
          {(item.size / 1024).toFixed(0)} KB
        </Text>
      </View>

      {/* Right side arrow — tap karne se file open hogi */}
      <TouchableOpacity
        onPress={() => onOpen(item)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Icon name="chevron-right" size={22} color="#BDBDBD" />
      </TouchableOpacity>
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

const DocumentUploadScreen = () => {
  const { width } = useWindowDimensions();
  const scale = (size: number) => (width / 375) * size;

  const {
    documents,
    pickedFile,
    isSaving,
    pickDocument,
    saveDocument,
    openDocument,
    cancelPicked,
  } = useDocumentUpload();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor={HEADER_COLOR} barStyle="light-content" />

      {/* ── Header (Dashboard jaisa hi) ── */}
      <View style={styles.header}>
        <View style={styles.headerIconBtn} />
        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle, { fontSize: scale(22) }]} numberOfLines={1}>
            My Documents
          </Text>
          <Text style={[styles.headerSub, { fontSize: scale(13) }]} numberOfLines={1}>
            Pick & save your files
          </Text>
        </View>
        <View style={styles.headerRightContainer}>
          <Icon name="folder" size={scale(22)} color="#fff" />
        </View>
      </View>

      <View style={styles.body}>
        {/* ── Pick button (hamesha upar dikhega) ── */}
        <TouchableOpacity style={styles.pickButton} onPress={pickDocument} activeOpacity={0.7}>
          <Icon name="upload-file" size={20} color="#fff" />
          <Text style={styles.pickButtonText}>Pick a Document</Text>
        </TouchableOpacity>

        {/* ── Jab tak file save nahi hoti, uska preview + save button dikhao ── */}
        {pickedFile && (
          <View style={styles.previewBox}>
            <Icon name="insert-drive-file" size={20} color="#6C63FF" />
            <Text style={styles.previewName} numberOfLines={1}>
              {pickedFile.name}
            </Text>

            <TouchableOpacity onPress={cancelPicked} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Icon name="close" size={18} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveDocument}
              disabled={isSaving}
              activeOpacity={0.7}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ── Saved documents ki list — GenericFlatList wahi reuse kiya jo Dashboard mein hai ── */}
        <GenericFlatList<SavedDocument>
          data={documents}
          isLoading={false}
          error={null}
          onRetry={() => {}}
          keyExtractor={item => item.id}
          renderItem={item => <DocumentTile item={item} onOpen={openDocument} />}
          emptyMessage="No documents saved yet"
        />
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFEFEF',
  },

  // Header — same as Dashboard
  header: {
    backgroundColor: HEADER_COLOR,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  headerSub: {
    color: '#D6D3FF',
    marginTop: 2,
    fontWeight: '500',
  },
  headerRightContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  body: {
    flex: 1,
    paddingHorizontal: 16,
  },

  // Pick button
  pickButton: {
    marginTop: 16,
    backgroundColor: '#6C63FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  pickButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  // Preview box (before saving)
  previewBox: {
    marginTop: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    elevation: 1,
  },
  previewName: {
    flex: 1,
    fontSize: 13,
    color: '#333',
  },
  saveButton: {
    backgroundColor: '#00C853',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    minWidth: 50,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },

  // Tile (same look as Dashboard tile)
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 14,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileText: {
    flex: 1,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 3,
  },
  tileDesc: {
    fontSize: 12,
    color: '#888',
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#999',
    fontSize: 13,
  },
});

export default DocumentUploadScreen;